import { Command } from 'commander';
import chalk from 'chalk';
import clipboard from 'clipboardy';
import open from 'open';
import { random, all, categories } from '../lib/excuses.js';
import { saveFavorite, removeFavorite, listFavorites } from '../lib/storage.js';

function mailto(text) {
  const body = encodeURIComponent('Hey,\n\n' + text + '\n\nSent via dev-excuse-generator.');
  return `mailto:?subject=Dev%20Excuse&body=${body}`;
}

function twitter(text) {
  const body = encodeURIComponent(text);
  return `https://twitter.com/intent/tweet?text=${body}`;
}

async function generate(category, copy) {
  try {
    const excuse = random(category);
    console.log(chalk.blueBright('📢 ') + excuse.text + ' ' + chalk.gray('(' + excuse.index + '/' + excuse.total + ')'));
    if (copy) {
      await clipboard.write(excuse.text);
      console.log(chalk.green('Copied to clipboard.'));
    }
  } catch (err) {
    console.error(chalk.red('Error: ' + err.message));
    process.exit(1);
  }
}

const program = new Command();
program.name('dev-excuse').description('Generate random developer excuses').version('1.0.0');
program
       .option('-c, --category <name>', 'Filter by category', (val) => val.split(',').map((s) => s.trim()))
       .option('--list-categories', 'List available categories and exit')
       .option('--list-all', 'List all excuses and exit')
       .option('--copy', 'Copy excuse to clipboard')
       .action(async (options) => {
         if (options.listCategories) {
           console.log(categories().join('\n'));
         } else if (options.listAll) {
           for (const exc of all()) console.log(chalk.cyan('[' + exc.index + ']') + ' ' + exc.text + chalk.gray(' (' + exc.categories.join(', ') + ')'));
         } else {
           await generate(options.category, options.copy);
         }
       });

const favorite = program.command('favorite').description('Manage favorites');
favorite.command('add').action(async () => {
  const { text, index } = random();
  await saveFavorite({ index, text });
  console.log(chalk.green('⭐') + ' Favorite added: #' + index);
});
favorite.command('remove <index>').action(async (index) => {
  await removeFavorite(Number(index));
  console.log(chalk.yellow('Removed favorite #' + index));
});
favorite.command('list').action(async () => {
  const favs = await listFavorites();
  if (!favs.length) return console.log(chalk.gray('No favorites yet.'));
  for (const f of favs) console.log(chalk.cyan('#' + f.index) + ' ' + f.text);
});

const share = program.command('share');
share.command('email').action(async () => {
  const { text } = random();
  await open(mailto(text));
});
share.command('twitter').action(async () => {
  const { text } = random();
  await open(twitter(text));
});

await program.parseAsync();
