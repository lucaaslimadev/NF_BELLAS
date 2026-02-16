import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface ResultadoEnvio {
  sucesso: boolean;
  protocolo?: string;
  codigo?: string;
  mensagem?: string;
  xmlRetorno?: string;
}

/**
 * Serviço de comunicação com os webservices da SEFAZ (NF-e).
 * Implementação base: montagem de SOAP e envio HTTPS; em produção
 * integrar com URLs por UF/ambiente conforme manual da NF-e.
 */
@Injectable()
export class SefazService {
  constructor(private readonly config: ConfigService) {}

  private getAmbiente(): '1' | '2' {
    return (this.config.get('SEFAZ_AMBIENTE') || '2') as '1' | '2';
  }

  private getUf(): string {
    return this.config.get('SEFAZ_UF') || 'SP';
  }

  /**
   * Envia lote de NF-e para a SEFAZ (Recepção).
   * Em produção: montar envelope SOAP NFeRecepcao2, usar certificado A3 para mTLS.
   */
  async enviarLote(xmlLote: string): Promise<ResultadoEnvio> {
    const ambiente = this.getAmbiente();
    const uf = this.getUf();
    const url = this.getUrlRecepcao(uf, ambiente);
    try {
      const envelope = this.montarEnvelopeRecepcao(xmlLote);
      const response = await this.enviarSoap(url, envelope);
      return this.interpretarRespostaRecepcao(response);
    } catch (err: any) {
      return {
        sucesso: false,
        codigo: 'ERR',
        mensagem: err?.message || 'Falha na comunicação com a SEFAZ',
      };
    }
  }

  /**
   * Consulta protocolo de autorização (NFeRetRecepcao).
   */
  async consultarRecibo(recibo: string): Promise<ResultadoEnvio> {
    const ambiente = this.getAmbiente();
    const uf = this.getUf();
    const url = this.getUrlRetRecepcao(uf, ambiente);
    try {
      const envelope = this.montarEnvelopeConsultaRecibo(recibo);
      const response = await this.enviarSoap(url, envelope);
      return this.interpretarRespostaRetRecepcao(response);
    } catch (err: any) {
      return {
        sucesso: false,
        codigo: 'ERR',
        mensagem: err?.message || 'Falha ao consultar recibo',
      };
    }
  }

  /**
   * Consulta NF-e por chave (NFeConsultaProtocolo2).
   */
  async consultarChave(chave: string): Promise<ResultadoEnvio> {
    const ambiente = this.getAmbiente();
    const uf = this.getUf();
    const url = this.getUrlConsulta(uf, ambiente);
    try {
      const envelope = this.montarEnvelopeConsultaChave(chave);
      const response = await this.enviarSoap(url, envelope);
      return this.interpretarRespostaConsulta(response);
    } catch (err: any) {
      return {
        sucesso: false,
        codigo: 'ERR',
        mensagem: err?.message || 'Falha ao consultar chave',
      };
    }
  }

  /**
   * Evento de cancelamento (NFeEvento).
   */
  async cancelar(chave: string, justificativa: string, protocolo: string): Promise<ResultadoEnvio> {
    const ambiente = this.getAmbiente();
    const uf = this.getUf();
    const url = this.getUrlEvento(uf, ambiente);
    try {
      const envelope = this.montarEnvelopeCancelamento(chave, justificativa, protocolo);
      const response = await this.enviarSoap(url, envelope);
      return this.interpretarRespostaEvento(response);
    } catch (err: any) {
      return {
        sucesso: false,
        codigo: 'ERR',
        mensagem: err?.message || 'Falha ao cancelar NF-e',
      };
    }
  }

  private getUrlRecepcao(uf: string, ambiente: string): string {
    const base = ambiente === '1'
      ? 'https://nfe.sefaz.rs.gov.br/ws/NfeRecepcao/NfeRecepcao2.asmx'
      : 'https://nfe-homologacao.svrs.rs.gov.br/ws/NfeRecepcao/NfeRecepcao2.asmx';
    return base;
  }

  private getUrlRetRecepcao(uf: string, ambiente: string): string {
    const base = ambiente === '1'
      ? 'https://nfe.sefaz.rs.gov.br/ws/NfeRetRecepcao/NfeRetRecepcao2.asmx'
      : 'https://nfe-homologacao.svrs.rs.gov.br/ws/NfeRetRecepcao/NfeRetRecepcao2.asmx';
    return base;
  }

  private getUrlConsulta(uf: string, ambiente: string): string {
    const base = ambiente === '1'
      ? 'https://nfe.sefaz.rs.gov.br/ws/NfeConsulta/NfeConsulta2.asmx'
      : 'https://nfe-homologacao.svrs.rs.gov.br/ws/NfeConsulta/NfeConsulta2.asmx';
    return base;
  }

  private getUrlEvento(uf: string, ambiente: string): string {
    const base = ambiente === '1'
      ? 'https://nfe.sefaz.rs.gov.br/ws/NfeRecepcaoEvento/NfeRecepcaoEvento.asmx'
      : 'https://nfe-homologacao.svrs.rs.gov.br/ws/NfeRecepcaoEvento/NfeRecepcaoEvento.asmx';
    return base;
  }

  private montarEnvelopeRecepcao(xmlLote: string): string {
    return `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope" xmlns:nfe="http://www.portalfiscal.inf.br/nfe/wsdl/NFeRecepcao2">
  <soap:Body>
    <nfe:nfeDadosMsg>${this.escapeXml(xmlLote)}</nfe:nfeDadosMsg>
  </soap:Body>
</soap:Envelope>`;
  }

  private montarEnvelopeConsultaRecibo(recibo: string): string {
    return `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope" xmlns:nfe="http://www.portalfiscal.inf.br/nfe/wsdl/NFeRetRecepcao2">
  <soap:Body>
    <nfe:nfeDadosMsg><consReciNFe xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00"><tpAmb>2</tpAmb><nRec>${recibo}</nRec></consReciNFe></nfe:nfeDadosMsg>
  </soap:Body>
</soap:Envelope>`;
  }

  private montarEnvelopeConsultaChave(chave: string): string {
    return `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope" xmlns:nfe="http://www.portalfiscal.inf.br/nfe/wsdl/NFeConsultaProtocolo2">
  <soap:Body>
    <nfe:nfeDadosMsg><consSitNFe xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00"><tpAmb>2</tpAmb><xServ>CONSULTAR</xServ><chNFe>${chave}</chNFe></consSitNFe></nfe:nfeDadosMsg>
  </soap:Body>
</soap:Envelope>`;
  }

  private montarEnvelopeCancelamento(chave: string, justificativa: string, protocolo: string): string {
    return `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope">
  <soap:Body>
    <nfeDadosMsg><evento xmlns="http://www.portalfiscal.inf.br/nfe"><infEvento><chNFe>${chave}</chNFe><tpEvento>110111</tpEvento><xEvento>Cancelamento</xEvento><nSeqEvento>1</nSeqEvento><xJust>${this.escapeXml(justificativa)}</xJust></infEvento></evento></nfeDadosMsg>
  </soap:Body>
</soap:Envelope>`;
  }

  private escapeXml(s: string): string {
    return s
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  private async enviarSoap(url: string, envelope: string): Promise<string> {
    const https = await import('https');
    const http = await import('http');
    const lib = url.startsWith('https') ? https : http;
    return new Promise((resolve, reject) => {
      const u = new URL(url);
      const options = {
        hostname: u.hostname,
        port: u.port || (u.protocol === 'https:' ? 443 : 80),
        path: u.pathname + u.search,
        method: 'POST',
        headers: {
          'Content-Type': 'application/soap+xml; charset=utf-8',
          'Content-Length': Buffer.byteLength(envelope, 'utf8'),
        },
      };
      const req = lib.request(options, (res: any) => {
        let body = '';
        res.on('data', (chunk: Buffer) => (body += chunk.toString()));
        res.on('end', () => resolve(body));
      });
      req.on('error', reject);
      req.write(envelope, 'utf8');
      req.end();
    });
  }

  private interpretarRespostaRecepcao(xml: string): ResultadoEnvio {
    try {
      if (xml.includes('nRec')) {
        const match = xml.match(/<nRec>(\d+)<\/nRec>/);
        return {
          sucesso: true,
          protocolo: match ? match[1] : undefined,
          xmlRetorno: xml,
        };
      }
      const codMatch = xml.match(/<cStat>(\d+)<\/cStat>/);
      const msgMatch = xml.match(/<xMotivo>([^<]+)<\/xMotivo>/);
      return {
        sucesso: false,
        codigo: codMatch ? codMatch[1] : 'ERR',
        mensagem: msgMatch ? msgMatch[1] : xml.slice(0, 200),
        xmlRetorno: xml,
      };
    } catch {
      return { sucesso: false, codigo: 'ERR', mensagem: xml.slice(0, 300) };
    }
  }

  private interpretarRespostaRetRecepcao(xml: string): ResultadoEnvio {
    try {
      if (xml.includes('cStat')) {
        const cStat = xml.match(/<cStat>(\d+)<\/cStat>/)?.[1];
        const nProt = xml.match(/<nProt>([^<]+)<\/nProt>/)?.[1];
        const xMotivo = xml.match(/<xMotivo>([^<]+)<\/xMotivo>/)?.[1];
        const sucesso = cStat === '100';
        return {
          sucesso,
          protocolo: nProt,
          codigo: cStat,
          mensagem: xMotivo,
          xmlRetorno: xml,
        };
      }
      return { sucesso: false, codigo: 'ERR', mensagem: xml.slice(0, 300), xmlRetorno: xml };
    } catch {
      return { sucesso: false, codigo: 'ERR', mensagem: xml.slice(0, 300) };
    }
  }

  private interpretarRespostaConsulta(xml: string): ResultadoEnvio {
    return this.interpretarRespostaRetRecepcao(xml);
  }

  private interpretarRespostaEvento(xml: string): ResultadoEnvio {
    try {
      const cStat = xml.match(/<cStat>(\d+)<\/cStat>/)?.[1];
      const xMotivo = xml.match(/<xMotivo>([^<]+)<\/xMotivo>/)?.[1];
      return {
        sucesso: cStat === '135',
        codigo: cStat,
        mensagem: xMotivo,
        xmlRetorno: xml,
      };
    } catch {
      return { sucesso: false, codigo: 'ERR', mensagem: xml.slice(0, 300) };
    }
  }
}
