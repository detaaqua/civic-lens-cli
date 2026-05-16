#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import fs from 'fs-extra';
import path from 'node:path';
import { analyzeWithOptionalAi } from './lib/ai.js';
import { queryLocalDocs } from './lib/rag.js';
import { renderMarkdown } from './lib/report.js';
import { EvidenceInput } from './lib/types.js';
import { ensureDirFor } from './lib/utils.js';

const program = new Command();

program
  .name('civic-lens')
  .description('AI-powered hyperlocal issue reporting copilot for the terminal')
  .version('0.1.0');

program.command('analyze')
  .description('Analyze civic evidence and generate an actionable report')
  .option('-t, --text <text>', 'Issue description text')
  .option('-f, --file <path...>', 'Evidence files such as photos, videos, audio, or notes')
  .option('-l, --location <location>', 'Location or landmark')
  .option('--occurred-at <time>', 'When the issue was observed')
  .option('--reporter <name>', 'Reporter name, kept in local report only')
  .option('--docs <dir>', 'Local policy/SOP docs directory for lightweight RAG')
  .option('-o, --out <path>', 'Output report path', 'civic-report.md')
  .option('--json', 'Write JSON instead of Markdown')
  .action(async (options) => {
    const input: EvidenceInput = {
      text: options.text,
      files: options.file ?? [],
      location: options.location,
      reporter: options.reporter,
      occurredAt: options.occurredAt
    };

    const query = [input.text, input.location, input.occurredAt, ...(input.files ?? [])].filter(Boolean).join(' ');
    const ragContext = await queryLocalDocs(query, options.docs);
    const result = await analyzeWithOptionalAi(input, ragContext);
    const output = options.json ? JSON.stringify(result, null, 2) : renderMarkdown(result);

    await ensureDirFor(path.resolve(options.out));
    await fs.writeFile(options.out, output, 'utf8');

    console.log(chalk.green('✓ Civic report generated'));
    console.log(chalk.bold('Output:'), options.out);
    console.log(chalk.bold('Category:'), result.category);
    console.log(chalk.bold('Severity:'), severityColor(result.severity));
    console.log(chalk.bold('Source:'), result.source);
  });

program.command('init-docs')
  .description('Create example local policy docs for RAG demos')
  .option('-d, --dir <dir>', 'Docs output directory', 'examples/local-docs')
  .action(async (options) => {
    await fs.ensureDir(options.dir);
    await fs.writeFile(path.join(options.dir, 'road-maintenance.md'), `# Road Maintenance SOP\n\nRoad holes, damaged asphalt, unsafe sidewalks, and broken drainage near roads should be escalated to the Public Works team. High priority if the issue risks motorbike accidents or blocks access.`, 'utf8');
    await fs.writeFile(path.join(options.dir, 'sanitation.md'), `# Sanitation SOP\n\nTrash accumulation, odor, pests, and illegal dumping should be reported to the sanitation office. Include location, photo evidence, duration, and whether waste blocks public access.`, 'utf8');
    await fs.writeFile(path.join(options.dir, 'flooding.md'), `# Flooding SOP\n\nWaterlogging and blocked drains should include water height, duration, nearest landmark, and whether homes or roads are affected. Critical cases require emergency escalation.`, 'utf8');
    console.log(chalk.green(`✓ Example docs created at ${options.dir}`));
  });

program.command('demo')
  .description('Generate a sample road damage report')
  .action(async () => {
    const docsDir = 'examples/local-docs';
    if (!(await fs.pathExists(docsDir))) {
      await fs.ensureDir(docsDir);
      await fs.writeFile(path.join(docsDir, 'road-maintenance.md'), '# Road Maintenance SOP\n\nRoad holes, jalan berlubang, damaged asphalt, and unsafe roads should be escalated to Public Works with location, time, and privacy-safe photo evidence.', 'utf8');
    }
    const input: EvidenceInput = {
      text: 'Ada jalan berlubang cukup parah, motor sering menghindar mendadak dan berbahaya saat malam.',
      files: ['examples/pothole-photo.jpg'],
      location: 'near Gate 2, North Market',
      occurredAt: new Date().toISOString()
    };
    const ragContext = await queryLocalDocs(`${input.text} ${input.location}`, docsDir);
    const result = await analyzeWithOptionalAi(input, ragContext);
    await fs.writeFile('examples/demo-report.md', renderMarkdown(result), 'utf8');
    console.log(chalk.green('✓ Demo report generated at examples/demo-report.md'));
  });

program.parseAsync();

function severityColor(severity: string) {
  if (severity === 'critical') return chalk.red.bold(severity);
  if (severity === 'high') return chalk.red(severity);
  if (severity === 'medium') return chalk.yellow(severity);
  return chalk.green(severity);
}
