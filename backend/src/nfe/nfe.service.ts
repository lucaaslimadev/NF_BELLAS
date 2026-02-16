import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Nfe } from './entities/nfe.entity';
import { NfeItem } from './entities/nfe-item.entity';
import { HistoricoTransmissao } from './entities/historico-transmissao.entity';
import { EmpresaService } from '../empresa/empresa.service';
import { ClienteService } from '../cliente/cliente.service';
import { ConfiguracaoService } from '../configuracao/configuracao.service';
import { CertificadoService } from '../certificado/certificado.service';
import { SefazService } from '../sefaz/sefaz.service';
import { LogService } from '../log/log.service';
import { XMLBuilder } from 'fast-xml-parser';

export interface EmitirNfeDto {
  id_empresa: number;
  id_cliente: number;
  natureza_operacao: string;
  numero: number;
  serie?: number;
  data_emissao?: string;
  itens: Array<{
    id_produto?: number;
    codigo: string;
    descricao: string;
    ncm: string;
    cfop: string;
    unidade: string;
    quantidade: number;
    valor_unitario: number;
    valor_total?: number;
    cst_icms?: string;
    csosn?: string;
    aliquota_icms?: number;
    valor_icms?: number;
    cst_pis?: string;
    aliquota_pis?: number;
    valor_pis?: number;
    cst_cofins?: string;
    aliquota_cofins?: number;
    valor_cofins?: number;
  }>;
}

@Injectable()
export class NfeService {
  constructor(
    @InjectRepository(Nfe)
    private readonly nfeRepo: Repository<Nfe>,
    @InjectRepository(NfeItem)
    private readonly itemRepo: Repository<NfeItem>,
    @InjectRepository(HistoricoTransmissao)
    private readonly histRepo: Repository<HistoricoTransmissao>,
    private readonly empresaService: EmpresaService,
    private readonly clienteService: ClienteService,
    private readonly configService: ConfiguracaoService,
    private readonly certificadoService: CertificadoService,
    private readonly sefazService: SefazService,
    private readonly logService: LogService,
  ) {}

  async findAll(filtros?: { status?: string; limit?: number }): Promise<Nfe[]> {
    const qb = this.nfeRepo
      .createQueryBuilder('nfe')
      .leftJoinAndSelect('nfe.cliente', 'cliente')
      .leftJoinAndSelect('nfe.empresa', 'empresa')
      .orderBy('nfe.id', 'DESC');
    if (filtros?.status) qb.andWhere('nfe.status = :status', { status: filtros.status });
    if (filtros?.limit) qb.take(filtros.limit);
    return qb.getMany();
  }

  async findOne(id: number): Promise<Nfe> {
    const nfe = await this.nfeRepo.findOne({
      where: { id },
      relations: ['cliente', 'empresa', 'itens'],
    });
    if (!nfe) throw new NotFoundException('NF-e não encontrada');
    return nfe;
  }

  async criarRascunho(dto: EmitirNfeDto): Promise<Nfe> {
    const empresa = await this.empresaService.findOne(dto.id_empresa);
    const cliente = await this.clienteService.findOne(dto.id_cliente);
    const valorProdutos = dto.itens.reduce((s, i) => s + Number(i.valor_total ?? i.quantidade * i.valor_unitario), 0);
    const nfe = this.nfeRepo.create({
      id_empresa: dto.id_empresa,
      id_cliente: dto.id_cliente,
      serie: dto.serie ?? 1,
      numero: dto.numero,
      data_emissao: dto.data_emissao ? new Date(dto.data_emissao) : new Date(),
      data_saida: dto.data_emissao ? new Date(dto.data_emissao) : new Date(),
      natureza_operacao: dto.natureza_operacao,
      valor_produtos: valorProdutos,
      valor_total: valorProdutos,
      status: 'rascunho',
    });
    const saved = await this.nfeRepo.save(nfe);
    for (let i = 0; i < dto.itens.length; i++) {
      const it = dto.itens[i];
      const valorTotal = Number(it.valor_total ?? it.quantidade * it.valor_unitario);
      const item = this.itemRepo.create({
        id_nfe: saved.id,
        id_produto: it.id_produto,
        numero_item: i + 1,
        codigo: it.codigo,
        descricao: it.descricao,
        ncm: it.ncm,
        cfop: it.cfop,
        unidade: it.unidade,
        quantidade: it.quantidade,
        valor_unitario: it.valor_unitario,
        valor_total: valorTotal,
        cst_icms: it.cst_icms,
        csosn: it.csosn,
        aliquota_icms: it.aliquota_icms,
        valor_icms: it.valor_icms,
        cst_pis: it.cst_pis,
        aliquota_pis: it.aliquota_pis,
        valor_pis: it.valor_pis,
        cst_cofins: it.cst_cofins,
        aliquota_cofins: it.aliquota_cofins,
        valor_cofins: it.valor_cofins,
      });
      await this.itemRepo.save(item);
    }
    await this.logService.info('NfeService', 'Rascunho NF-e criado', JSON.stringify({ id: saved.id, numero: saved.numero }));
    return this.findOne(saved.id);
  }

  async emitir(id: number, certificadoThumbprint?: string): Promise<{ nfe: Nfe; protocolo?: string; mensagem?: string }> {
    const nfe = await this.findOne(id);
    if (nfe.status !== 'rascunho') throw new BadRequestException('Apenas rascunhos podem ser emitidos');
    const thumb = certificadoThumbprint || (await this.configService.get('certificado_thumbprint')) || undefined;
    const xml = await this.gerarXmlNfe(nfe);
    const xmlAssinado = await this.certificadoService.assinarXml(xml, thumb || 'MOCK_THUMB_DEV');
    const empresa = await this.empresaService.findOne(nfe.id_empresa);
    const cnpj = empresa.cnpj.replace(/\D/g, '');
    const lote = `<enviNFe xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00"><idLote>${Date.now()}</idLote><indSinc>1</indSinc>${xmlAssinado.replace(/<\?xml[^?]*\?>\s*/i, '')}</enviNFe>`;
    const resultado = await this.sefazService.enviarLote(lote);
    await this.histRepo.save(
      this.histRepo.create({
        id_nfe: nfe.id,
        data_hora: new Date(),
        sucesso: resultado.sucesso ? 1 : 0,
        codigo_resposta: resultado.codigo,
        mensagem_resposta: resultado.mensagem,
        protocolo: resultado.protocolo,
      }),
    );
    if (resultado.sucesso && resultado.protocolo) {
      const ret = await this.sefazService.consultarRecibo(resultado.protocolo);
      if (ret.sucesso && ret.protocolo) {
        nfe.status = 'autorizada';
        nfe.protocolo = ret.protocolo;
        nfe.data_autorizacao = new Date();
        nfe.xml_enviado = xmlAssinado;
        nfe.xml_autorizado = ret.xmlRetorno || undefined;
        nfe.chave = this.extrairChaveDoXml(ret.xmlRetorno || '') || this.gerarChaveMock(cnpj, nfe);
        await this.nfeRepo.save(nfe);
        await this.logService.info('NfeService', 'NF-e autorizada', JSON.stringify({ id: nfe.id, chave: nfe.chave }));
        return { nfe: await this.findOne(id), protocolo: ret.protocolo };
      }
      nfe.motivo_rejeicao = ret.mensagem || 'Erro ao consultar recibo';
      nfe.status = 'rejeitada';
      await this.nfeRepo.save(nfe);
      return { nfe: await this.findOne(id), mensagem: nfe.motivo_rejeicao };
    }
    nfe.motivo_rejeicao = resultado.mensagem || 'Erro no envio';
    nfe.status = 'rejeitada';
    await this.nfeRepo.save(nfe);
    return { nfe: await this.findOne(id), mensagem: nfe.motivo_rejeicao };
  }

  private extrairChaveDoXml(xml: string): string | null {
    const m = xml.match(/<chNFe>(\d{44})<\/chNFe>/);
    return m ? m[1] : null;
  }

  private gerarChaveMock(cnpj: string, nfe: Nfe): string {
    const uf = '35';
    const aamm = (nfe.data_emissao as Date).toISOString().slice(2, 4) + (nfe.data_emissao as Date).toISOString().slice(5, 7);
    const cnpjPad = cnpj.padStart(14, '0');
    const mod = '55';
    const serie = String(nfe.serie).padStart(3, '0');
    const num = String(nfe.numero).padStart(9, '0');
    const tpEmis = '1';
    const cNF = String(Math.floor(Math.random() * 99999999)).padStart(8, '0');
    const chave = uf + aamm + cnpjPad + mod + serie + num + tpEmis + cNF;
    const dig = this.calcularDigitoVerificadorChave(chave);
    return chave + dig;
  }

  private calcularDigitoVerificadorChave(chave43: string): string {
    const pesos = [4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    let s = 0;
    for (let i = 0; i < 43; i++) s += parseInt(chave43[i], 10) * pesos[i];
    const r = s % 11;
    return r === 0 || r === 1 ? '0' : String(11 - r);
  }

  private async gerarXmlNfe(nfe: Nfe): Promise<string> {
    const full = await this.findOne(nfe.id);
    const empresa = full.empresa!;
    const cliente = full.cliente!;
    const cnpj = empresa.cnpj.replace(/\D/g, '');
    const uf = await this.configService.get('SEFAZ_UF') || empresa.uf;
    const ambiente = (await this.configService.get('ambiente_sefaz')) || '2';
    const ide = {
      cUF: this.getCodigoUF(uf),
      cNF: String(Math.floor(Math.random() * 99999999)).padStart(8, '0'),
      natOp: full.natureza_operacao,
      mod: '55',
      serie: full.serie,
      nNF: full.numero,
      dhEmi: (full.data_emissao as Date).toISOString().replace(/\.\d{3}Z$/, '-00:00'),
      tpNF: full.tipo_operacao,
      idDest: '1',
      cMunFG: empresa.cod_municipio,
      tpImp: '1',
      tpEmis: '1',
      cDV: '0',
      tpAmb: ambiente,
      finNFe: full.finalidade,
      indFinal: '1',
      indPres: '1',
      procEmi: '0',
      verProc: '1.0',
    };
    const emit = {
      CNPJ: cnpj,
      xNome: empresa.razao_social,
      xFant: empresa.nome_fantasia || empresa.razao_social,
      enderEmit: {
        xLgr: empresa.logradouro,
        nro: empresa.numero,
        xBairro: empresa.bairro,
        cMun: empresa.cod_municipio,
        xMun: empresa.nome_municipio,
        UF: empresa.uf,
        CEP: empresa.cep.replace(/\D/g, ''),
        cPais: empresa.cod_pais,
        xPais: empresa.nome_pais,
        fone: empresa.fone?.replace(/\D/g, '') || undefined,
      },
      IE: empresa.ie,
      CRT: String(empresa.crt),
    };
    const dest = {
      CNPJ: cliente.cnpj_cpf.length === 14 ? cliente.cnpj_cpf : undefined,
      CPF: cliente.cnpj_cpf.length === 11 ? cliente.cnpj_cpf : undefined,
      xNome: cliente.razao_social,
      enderDest: {
        xLgr: cliente.logradouro || 'Não informado',
        nro: cliente.numero || 'S/N',
        xBairro: cliente.bairro || '',
        cMun: cliente.cod_municipio || '',
        xMun: cliente.nome_municipio || '',
        UF: cliente.uf || '',
        CEP: (cliente.cep || '').replace(/\D/g, '') || undefined,
        cPais: cliente.cod_pais || '105',
        xPais: cliente.nome_pais || 'Brasil',
        fone: cliente.fone?.replace(/\D/g, '') || undefined,
      },
      indIEDest: '1',
      IE: cliente.ie || undefined,
      email: cliente.email || undefined,
    };
    const det = (full.itens || []).map((it, idx) => ({
      '@_nItem': idx + 1,
      prod: {
        cProd: it.codigo,
        cEAN: 'SEM GTIN',
        xProd: it.descricao,
        NCM: it.ncm,
        CFOP: it.cfop,
        uCom: it.unidade,
        qCom: it.quantidade,
        vUnCom: it.valor_unitario,
        vProd: it.valor_total,
        cEANTrib: 'SEM GTIN',
        uTrib: it.unidade,
        qTrib: it.quantidade,
        vUnTrib: it.valor_unitario,
        indTot: '1',
      },
      imposto: {
        ICMS: {
          icms00: {
            orig: it.origem ?? 0,
            CST: it.cst_icms || '00',
            modBC: '0',
            vBC: it.valor_icms ? Number(it.valor_icms) / (Number(it.aliquota_icms) / 100 || 1) : 0,
            pICMS: it.aliquota_icms ?? 0,
            vICMS: it.valor_icms ?? 0,
          },
        },
        PIS: {
          pisAliq: {
            CST: it.cst_pis || '01',
            vBC: it.valor_total,
            pPIS: it.aliquota_pis ?? 0,
            vPIS: it.valor_pis ?? 0,
          },
        },
        COFINS: {
          cofinsAliq: {
            CST: it.cst_cofins || '01',
            vBC: it.valor_total,
            pCOFINS: it.aliquota_cofins ?? 0,
            vCOFINS: it.valor_cofins ?? 0,
          },
        },
      },
    }));
    const total = {
      ICMSTot: {
        vBC: 0,
        vICMS: (full.itens || []).reduce((s, i) => s + Number(i.valor_icms || 0), 0),
        vPIS: (full.itens || []).reduce((s, i) => s + Number(i.valor_pis || 0), 0),
        vCOFINS: (full.itens || []).reduce((s, i) => s + Number(i.valor_cofins || 0), 0),
        vNF: full.valor_total,
      },
    };
    const infNFe = {
      '@_versao': '4.00',
      '@_Id': `NFe${this.gerarChaveMock(cnpj, full)}`,
      ide,
      emit,
      dest,
      det,
      total,
    };
    const builder = new XMLBuilder({
      ignoreAttributes: false,
      attributeNamePrefix: '@_',
      format: true,
    });
    const xmlObj = { NFe: { infNFe } };
    const xmlStr = '<?xml version="1.0" encoding="UTF-8"?>\n' + builder.build(xmlObj);
    return xmlStr;
  }

  private getCodigoUF(uf: string): number {
    const map: Record<string, number> = {
      AC: 12, AL: 27, AM: 13, AP: 16, BA: 29, CE: 23, DF: 53, ES: 32, GO: 52, MA: 21, MG: 31, MS: 50, MT: 51,
      PA: 15, PB: 25, PE: 26, PI: 22, PR: 41, RJ: 33, RN: 24, RO: 11, RR: 14, RS: 43, SC: 42, SE: 28, SP: 35, TO: 17,
    };
    return map[uf.toUpperCase()] || 35;
  }

  async cancelar(id: number, justificativa: string): Promise<Nfe> {
    const nfe = await this.findOne(id);
    if (nfe.status !== 'autorizada') throw new BadRequestException('Apenas NF-e autorizadas podem ser canceladas');
    if (!nfe.chave || !nfe.protocolo) throw new BadRequestException('NF-e sem chave ou protocolo');
    const resultado = await this.sefazService.cancelar(nfe.chave, justificativa, nfe.protocolo);
    if (resultado.sucesso) {
      nfe.status = 'cancelada';
      nfe.motivo_cancelamento = justificativa;
      await this.nfeRepo.save(nfe);
      await this.logService.info('NfeService', 'NF-e cancelada', JSON.stringify({ id: nfe.id }));
      return this.findOne(id);
    }
    throw new BadRequestException(resultado.mensagem || 'Falha ao cancelar na SEFAZ');
  }

  async getXml(id: number, tipo: 'enviado' | 'autorizado'): Promise<string> {
    const nfe = await this.findOne(id);
    const xml = tipo === 'autorizado' ? nfe.xml_autorizado : nfe.xml_enviado;
    if (!xml) throw new NotFoundException(`XML ${tipo} não disponível`);
    return xml;
  }
}
