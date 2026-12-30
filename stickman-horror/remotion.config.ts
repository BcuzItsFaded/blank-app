import {Config} from '@remotion/cli/config';
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(94);
Config.setCodec('h264');
Config.setCrf(20);
Config.setPixelFormat('yuv420p');
Config.setMuted(true);
Config.setOverwriteOutput(true);
if (process.env.CHROME) Config.setBrowserExecutable(process.env.CHROME);
