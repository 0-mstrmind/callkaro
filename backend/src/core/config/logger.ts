import { createLogger, format, transports } from "winston";

const isProd = process.env.NODE_ENV === "production";

export const logger = createLogger({
  level: isProd ? "info" : "debug",
  format: isProd
    ? format.combine(format.timestamp(), format.errors({ stack: true }), format.json())
    : format.combine(
        format.colorize(),
        format.timestamp({ format: "YY-MM-DD hh:mm:ss A" }),
        format.errors({ stack: true }),
        format.printf(({ level, message, timestamp, stack, ...meta }) => {
          const metaStr = Object.keys(meta).length
            ? ` ${JSON.stringify(meta, null, 2)}`
            : "";
          const stackStr = stack ? `\n${stack}` : "";
          return `${timestamp} ${level}: ${message}${metaStr}${stackStr}`;
        }),
      ),
  transports: [new transports.Console()],
});
