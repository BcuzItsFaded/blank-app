// Loads the shared cast, the five-kid line-up, the kids' kit and the staging rules, then this episode's scenes.
process.env.EPISODE=['/../slate-34-final-sale/episode.js','/../kids-shared/kids.js','/../kids-shared/stage.js','/episode.js'].map(x=>__dirname+x).join(','); require('../slate-16-one-mile-closer/render.js');
