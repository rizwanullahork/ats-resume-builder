import {
  Document,
  ExternalHyperlink,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
  BorderStyle,
} from 'docx';
import { saveAs } from 'file-saver';
import { ResumeData } from '../types/resume';

function toHref(raw: string, prefix = 'https://'): string {
  const t = raw.trim();
  if (/^(https?:\/\/|mailto:|tel:)/i.test(t)) return t;
  return `${prefix}${t}`;
}

export async function exportResumeToDocx(data: ResumeData, accentHex = '#2563eb') {
  const cleanAccent = accentHex.replace('#', '');

  const sectionHeading = (title: string) =>
    new Paragraph({
      text: title.toUpperCase(),
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 240, after: 100 },
      border: {
        bottom: {
          color: cleanAccent,
          space: 4,
          style: BorderStyle.SINGLE,
          size: 8,
        },
      },
      children: [
        new TextRun({
          text: title.toUpperCase(),
          bold: true,
          size: 22,
          color: cleanAccent,
        }),
      ],
    });

  const children: Paragraph[] = [
    new Paragraph({
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: data.personal.fullName || 'Resume',
          bold: true,
          size: 40,
          color: '0f172a',
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 100 },
      children: [
        new TextRun({
          text: data.personal.jobTitle || '',
          bold: true,
          size: 24,
          color: cleanAccent,
        }),
      ],
    }),
    new Paragraph({
      spacing: { after: 180 },
      children: (() => {
        const entries: Array<{ text: string; link?: string }> = [
          data.personal.email
            ? { text: data.personal.email, link: `mailto:${data.personal.email.trim()}` }
            : null,
          data.personal.phone
            ? { text: data.personal.phone, link: `tel:${data.personal.phone.replace(/[^\d+]/g, '')}` }
            : null,
          data.personal.location ? { text: data.personal.location } : null,
          data.personal.linkedin
            ? { text: data.personal.linkedin, link: toHref(data.personal.linkedin) }
            : null,
          data.personal.github
            ? { text: data.personal.github, link: toHref(data.personal.github) }
            : null,
          data.personal.website
            ? { text: data.personal.website, link: toHref(data.personal.website) }
            : null,
        ].filter(Boolean) as Array<{ text: string; link?: string }>;

        const runs: Array<TextRun | ExternalHyperlink> = [];
        entries.forEach((entry, idx) => {
          if (idx > 0) {
            runs.push(new TextRun({ text: '  •  ', size: 19, color: '475569' }));
          }
          if (entry.link) {
            runs.push(
              new ExternalHyperlink({
                link: entry.link,
                children: [
                  new TextRun({
                    text: entry.text,
                    size: 19,
                    color: cleanAccent,
                    underline: {},
                  }),
                ],
              })
            );
          } else {
            runs.push(new TextRun({ text: entry.text, size: 19, color: '475569' }));
          }
        });
        return runs;
      })(),
    }),
  ];

  if (data.summary.trim()) {
    children.push(sectionHeading('Professional Summary'));
    children.push(
      new Paragraph({
        spacing: { after: 120 },
        children: [new TextRun({ text: data.summary, size: 21, color: '1e293b' })],
      })
    );
  }

  if (data.experience.length > 0) {
    children.push(sectionHeading('Work Experience'));
    for (const exp of data.experience) {
      children.push(
        new Paragraph({
          spacing: { before: 120, after: 40 },
          children: [
            new TextRun({ text: exp.role, bold: true, size: 22, color: '0f172a' }),
            new TextRun({
              text: exp.company ? `  —  ${exp.company}` : '',
              bold: true,
              size: 21,
              color: '334155',
            }),
            new TextRun({
              text:
                exp.startDate || exp.endDate
                  ? `   (${exp.startDate}${exp.endDate ? ` – ${exp.endDate}` : ''})`
                  : '',
              size: 19,
              color: '64748b',
            }),
          ],
        })
      );

      for (const bullet of exp.bullets) {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 50 },
            children: [new TextRun({ text: bullet, size: 20, color: '1e293b' })],
          })
        );
      }
    }
  }

  if (data.education.length > 0) {
    children.push(sectionHeading('Education'));
    for (const edu of data.education) {
      children.push(
        new Paragraph({
          spacing: { before: 100, after: 40 },
          children: [
            new TextRun({ text: edu.degree, bold: true, size: 21, color: '0f172a' }),
            new TextRun({
              text: edu.school ? `  |  ${edu.school}` : '',
              size: 20,
              color: '334155',
            }),
            new TextRun({
              text:
                edu.startDate || edu.endDate
                  ? `   (${edu.startDate}${edu.endDate ? ` – ${edu.endDate}` : ''})`
                  : '',
              size: 19,
              color: '64748b',
            }),
          ],
        })
      );
      if (edu.gpa || edu.highlights) {
        children.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: [edu.gpa ? `GPA: ${edu.gpa}` : '', edu.highlights].filter(Boolean).join(' · '),
                size: 19,
                color: '475569',
              }),
            ],
          })
        );
      }
    }
  }

  if (data.skills.length > 0) {
    children.push(sectionHeading('Skills'));
    for (const group of data.skills) {
      children.push(
        new Paragraph({
          spacing: { after: 60 },
          children: [
            new TextRun({ text: `${group.category}: `, bold: true, size: 20, color: '0f172a' }),
            new TextRun({ text: group.items.join(', '), size: 20, color: '334155' }),
          ],
        })
      );
    }
  }

  if (data.projects.length > 0) {
    children.push(sectionHeading('Projects'));
    for (const proj of data.projects) {
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [
            new TextRun({ text: proj.name, bold: true, size: 21, color: '0f172a' }),
            new TextRun({ text: proj.description ? ` — ${proj.description}` : '', size: 20, color: '334155' }),
          ],
        })
      );
    }
  }

  if (data.certifications.length > 0) {
    children.push(sectionHeading('Certifications'));
    for (const cert of data.certifications) {
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: [cert.name, cert.issuer, cert.date].filter(Boolean).join(' · '),
              size: 20,
              color: '1e293b',
            }),
          ],
        })
      );
    }
  }

  if (data.languages.length > 0) {
    children.push(sectionHeading('Languages'));
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: data.languages.map((l) => `${l.name} (${l.level})`).join('  •  '),
            size: 20,
            color: '334155',
          }),
        ],
      })
    );
  }

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });

  const blob = await Packer.toBlob(doc);
  const safeName = (data.personal.fullName || 'Resume').replace(/[^a-z0-9]+/gi, '_');
  saveAs(blob, `${safeName}_Resume_Builder.docx`);
}
