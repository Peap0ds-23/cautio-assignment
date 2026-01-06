/**
 * Represents a single log entry.
 */
class LogEntry {
    /**
     * @param {Date} timestamp The timestamp of the log entry.
     * @param {string} logType The type of the log (e.g., INFO, ERROR).
     * @param {string} message The log message.
     */
    constructor(timestamp, logType, message) {
        this.timestamp = timestamp;
        this.logType = logType;
        this.message = message;
    }
}

module.exports = LogEntry;