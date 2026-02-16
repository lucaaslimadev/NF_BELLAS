import { Injectable } from '@nestjs/common';
import { spawn } from 'child_process';
import { platform } from 'os';
import { tmpdir } from 'os';
import { writeFileSync, readFileSync, unlinkSync, existsSync } from 'fs';
import { join } from 'path';

export interface CertificadoInfo {
  thumbprint: string;
  subject: string;
  validFrom: string;
  validTo: string;
}

/**
 * Serviço de certificado digital A3.
 * No Windows: utiliza assinador externo (ex: .NET) ou lista via PowerShell/certutil.
 * Em outros SO (desenvolvimento): retorna lista mock para testes.
 */
@Injectable()
export class CertificadoService {
  private isWindows(): boolean {
    return platform() === 'win32';
  }

  /**
   * Lista certificados disponíveis no repositório do Windows (CurrentUser\My).
   * Em ambiente não-Windows retorna lista vazia ou mock para desenvolvimento.
   */
  async listarCertificados(): Promise<CertificadoInfo[]> {
    if (!this.isWindows()) {
      return this.getMockCertificados();
    }
    return this.listarCertificadosWindows();
  }

  private async listarCertificadosWindows(): Promise<CertificadoInfo[]> {
    return new Promise((resolve) => {
      const ps = spawn('powershell', [
        '-NoProfile',
        '-Command',
        `
        Get-ChildItem -Path Cert:\\CurrentUser\\My | ForEach-Object {
          [PSCustomObject]@{
            Thumbprint = $_.Thumbprint
            Subject = $_.Subject
            NotBefore = $_.NotBefore.ToString('o')
            NotAfter = $_.NotAfter.ToString('o')
          }
        } | ConvertTo-Json -Compress
        `,
      ]);
      let out = '';
      let err = '';
      ps.stdout.on('data', (d) => (out += d.toString()));
      ps.stderr.on('data', (d) => (err += d.toString()));
      ps.on('close', (code) => {
        if (code !== 0 || !out.trim()) {
          resolve(this.getMockCertificados());
          return;
        }
        try {
          const arr = JSON.parse(out);
          const list = Array.isArray(arr) ? arr : [arr];
          resolve(
            list.map((c: any) => ({
              thumbprint: c.Thumbprint || '',
              subject: c.Subject || '',
              validFrom: c.NotBefore || '',
              validTo: c.NotAfter || '',
            })),
          );
        } catch {
          resolve(this.getMockCertificados());
        }
      });
    });
  }

  private getMockCertificados(): CertificadoInfo[] {
    return [
      {
        thumbprint: 'MOCK_THUMB_DEV',
        subject: 'CN=Certificado Mock (Desenvolvimento)',
        validFrom: new Date().toISOString(),
        validTo: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];
  }

  /**
   * Assina o XML da NF-e com o certificado indicado.
   * No Windows: chama assinador externo (ex: AssinadorNFe.exe) ou PowerShell/.NET.
   * Em desenvolvimento: retorna o mesmo XML (sem assinatura real) para fluxo de teste.
   */
  async assinarXml(xml: string, thumbprint: string): Promise<string> {
    if (!this.isWindows() || thumbprint === 'MOCK_THUMB_DEV') {
      return this.assinarXmlMock(xml);
    }
    return this.assinarXmlWindows(xml, thumbprint);
  }

  private assinarXmlMock(xml: string): string {
    return xml;
  }

  private async assinarXmlWindows(xml: string, thumbprint: string): Promise<string> {
    const dir = tmpdir();
    const inputPath = join(dir, `nfe_${Date.now()}_in.xml`);
    const outputPath = join(dir, `nfe_${Date.now()}_out.xml`);
    try {
      writeFileSync(inputPath, xml, 'utf8');
      const assinadorPath = process.env.ASSINADOR_NFE_PATH || 'AssinadorNFe.exe';
      if (!existsSync(assinadorPath)) {
        return xml;
      }
      return new Promise((resolve, reject) => {
        const child = spawn(assinadorPath, [inputPath, outputPath, thumbprint], {
          stdio: ['ignore', 'pipe', 'pipe'],
        });
        let stderr = '';
        child.stderr.on('data', (d) => (stderr += d.toString()));
        child.on('close', (code) => {
          if (existsSync(outputPath)) {
            try {
              const signed = readFileSync(outputPath, 'utf8');
              unlinkSync(outputPath);
              resolve(signed);
            } catch {
              resolve(xml);
            }
          } else {
            resolve(xml);
          }
          unlinkSync(inputPath);
        });
        child.on('error', () => {
          if (existsSync(inputPath)) unlinkSync(inputPath);
          resolve(xml);
        });
      });
    } catch {
      return xml;
    }
  }
}
