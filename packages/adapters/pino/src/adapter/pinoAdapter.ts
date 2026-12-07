import path from "node:path";
import { createRequire } from "node:module";

import pino, { Logger, Level } from "pino";

import { LoggerAdapter, LoggerLevel, LogEntry } from "@mushinn/core";

const require = createRequire(import.meta.url);

export interface PinoAdapterOptions {
  level?: LoggerLevel;
  logDirectory?: string;
  datePattern?: string;
  maxFiles?: number;
  prettyConsole?: boolean;
}

const LEVEL_MAP: Record<string, Level> = {
  fatal: "fatal",
  error: "error",
  warn: "warn",
  info: "info",
  http: "info",
  verbose: "debug",
  debug: "debug",
  silly: "trace",
  trace: "trace",
};

const toPinoLevel = (level: LoggerLevel): Level =>
  LEVEL_MAP[String(level).toLowerCase()] ?? "info";

export class PinoAdapter implements LoggerAdapter {
  private readonly logger: Logger;

  constructor(options: PinoAdapterOptions = {}) {
    const {
      level = LoggerLevel.DEBUG,
      logDirectory = "./logs",
      datePattern = "dd-MM-yyyy",
      maxFiles,
      prettyConsole = false,
    } = options;

    const pinoLevel = toPinoLevel(level);

    const transport = pino.transport({
      targets: [
        prettyConsole
          ? {
              target: require.resolve("pino-pretty"),
              level: pinoLevel,
              options: { colorize: true, messageKey: "message" },
            }
          : {
              target: "pino/file",
              level: pinoLevel,
              options: { destination: 1 },
            },

        {
          target: require.resolve("pino-roll"),
          level: pinoLevel,
          options: {
            file: path.join(logDirectory, "log"),
            frequency: "daily",
            dateFormat: datePattern,
            extension: ".log",
            mkdir: true,
            ...(maxFiles ? { limit: { count: maxFiles } } : {}),
          },
        },
      ],
    });

    this.logger = pino(
      {
        level: pinoLevel,
        base: undefined,
        timestamp: false,
        messageKey: "message",
        serializers: {
          error: pino.stdSerializers.err,
        },
      },
      transport
    );
  }

  log(entry: LogEntry): void {
    this.logger[toPinoLevel(entry.level)](
      {
        userId: entry.userId,
        threadId: entry.threadId,
        timestamp: entry.timestamp,
        error: entry.error,
      },
      entry.message
    );
  }

  flush(): Promise<void> {
    return new Promise((resolve, reject) =>
      this.logger.flush((err) => (err ? reject(err) : resolve()))
    );
  }
}