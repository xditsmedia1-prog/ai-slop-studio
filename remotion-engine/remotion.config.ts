import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setPixelFormat("yuv420p");
Config.setCodec("h264");
Config.setCrf(17);
Config.setOverwriteOutput(true);
Config.setConcurrency(2); // Safe for 16GB RAM Windows 11 systems
