const { parse: parseDate } = require('date-fns');
const LogEntry = require('./LogEntry');

/**
 * A utility class for parsing log lines into {@link LogEntry} objects.
 */
class LogParser {
    /**
     * Parses a single log line string into a {@link LogEntry}.
     *
     * @param {string} logLine The log line to parse.
     * @returns {LogEntry} The parsed {@link LogEntry}.
     * @throws {Error} if the log line format is invalid.
     */
    static parse(logLine) {
        const match = logLine.match(/^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}) \[(.*?)\] (.*)$/);
        if (!match) {
            throw new Error(`Invalid log line format: ${logLine}`);
        }

        const timestamp = parseDate(match[1], 'yyyy-MM-dd HH:mm:ss', new Date());
        const logType = match[2];
        const message = match[3];

        return new LogEntry(timestamp, logType, message);
    }
}

module.exports = LogParser;