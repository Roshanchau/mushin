# @mushinn/pino

The [Pino](https://github.com/pinojs/pino) adapter for **Mushin**, a multi-tenant, extensible logging library for Node.js.

`PinoAdapter` plugs into [`@mushinn/core`](https://www.npmjs.com/package/@mushinn/core) and sends every structured `LogEntry` to the console **and** to daily-rotating log files.

## Installation

```bash
npm install @mushinn/core @mushinn/pino
```

> Requires **Node.js >= 20**. `@mushinn/core` is a peer dependency.
>
> This package is **ESM only** for now: load it with `import`, not `require`.

For human-readable console output (`prettyConsole: true`), also install `pino-pretty`:

```bash
npm install pino-pretty
```

## Usage

Configure `LoggerService` **once** at startup with a `PinoAdapter` instance. After that, use `@Loggable()` and `LoggerService` anywhere — see the [`@mushinn/core`](https://www.npmjs.com/package/@mushinn/core) docs.

```ts
import { LoggerService, LoggerLevel } from "@mushinn/core";
import { PinoAdapter } from "@mushinn/pino";

LoggerService.configure(
  new PinoAdapter({
    // DEBUG is the most verbose level — info/warn/error/debug all pass.
    level: LoggerLevel.DEBUG,
    logDirectory: "./logs",
  })
);
```

## Options

All options are optional.

```ts
new PinoAdapter({
  level: LoggerLevel.DEBUG,  // default: DEBUG
  logDirectory: "./logs",    // default: "./logs"
  datePattern: "dd-MM-yyyy", // default: "dd-MM-yyyy"
  maxFiles: 14,              // default: unlimited
  prettyConsole: false,      // default: false
});
```

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `level` | `LoggerLevel` | `DEBUG` | Minimum level to emit. |
| `logDirectory` | `string` | `"./logs"` | Directory for log files. Created if missing. |
| `datePattern` | `string` | `"dd-MM-yyyy"` | Date used in filenames, in [date-fns format](https://date-fns.org/docs/format). |
| `maxFiles` | `number` | unlimited | Rotated files to keep besides the current one. Only counts files created by the running process. |
| `prettyConsole` | `boolean` | `false` | Colored, human-readable console output. Requires `pino-pretty`. |

## Behavior

- Logs are written as JSON to the **console** and to **daily-rotating files** inside `logDirectory`, named like `log.07-12-2026.1.log`.
- Each record includes the Mushin per-request fields — `threadId`, `userId`, `message`, `timestamp`, and `error` — so logs stay correlated across a request.
- `level` is written as a number: `20` debug, `30` info, `40` warn, `50` error.
- Errors passed to `LoggerService.error()` are serialized with their `type`, `message` and `stack`.
- `prettyConsole: true` changes only the console output; log files stay JSON.

```json
{"level":30,"userId":"user-123","threadId":"019...","timestamp":"07-12-2026 13:19:19:616","message":"manual info message"}
```

## Flushing logs

Pino writes from a worker thread. To force buffered logs out, for example before shutting down, keep a reference to the adapter and call `flush()`:

```ts
const adapter = new PinoAdapter();
LoggerService.configure(adapter);

// later
await adapter.flush();
```

## Related packages

| Package | Description |
| --- | --- |
| [`@mushinn/core`](https://www.npmjs.com/package/@mushinn/core) | Core API — `LoggerService`, `@Loggable`, `AsyncContextService`, middleware, interfaces. |
| [`@mushinn/pino`](https://www.npmjs.com/package/@mushinn/pino) | Pino adapter — console + daily-rotating log files. |
| [`@mushinn/winston`](https://www.npmjs.com/package/@mushinn/winston) | Winston adapter — console + daily-rotating file transport. |

## License

ISC