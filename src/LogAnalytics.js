const { isWithinInterval, parseISO } = require("date-fns");

/**
 * A log analytics engine that can store and query log entries efficiently.
 */
class LogAnalytics {
  constructor() {
    this.logs = [];
    this.logTypeIndex = new Map();
    this.invertedIndex = new Map();
  }

  /**
   * Adds a new log entry to the storage.
   *
   * @param {LogEntry} log The log entry to add.
   */
  addLog(log) {
    const logId = this.logs.length;
    this.logs.push(log);

    if (!this.logTypeIndex.has(log.logType)) {
      this.logTypeIndex.set(log.logType, []);
    }
    this.logTypeIndex.get(log.logType).push(logId);

    const words = log.message.toLowerCase().split(/[\s\.,!?;:'"(){}\[\]]+/);
    for (const word of words) {
      if (!this.invertedIndex.has(word)) {
        this.invertedIndex.set(word, new Set());
      }
      this.invertedIndex.get(word).add(logId);
    }
  }

  /**
   * Queries the stored logs based on a JSON query string.
   *
   * @param {string} jsonQuery The query in JSON format.
   * @returns {LogEntry[]} A list of matching log entries, sorted by timestamp.
   */
  query(jsonQuery) {
    const query = JSON.parse(jsonQuery);
    let matchingLogIds = this.executeQuery(query);

    const results = Array.from(matchingLogIds).map((id) => this.logs[id]);
    results.sort((a, b) => a.timestamp - b.timestamp);
    return results;
  }

  /**
   * Executes a query recursively.
   *
   * @param {object} query The JSON query object.
   * @returns {Set<number>} A set of log IDs that match the query.
   */
  executeQuery(query) {
    if (query.$and) {
      let result = null;
      for (const condition of query.$and) {
        const conditionResult = this.executeQuery(condition);
        if (result === null) {
          result = conditionResult;
        } else {
          result = new Set([...result].filter((id) => conditionResult.has(id)));
        }
      }
      return result || new Set();
    }

    if (query.logType) {
      return new Set(this.logTypeIndex.get(query.logType) || []);
    }

    if (query.message && query.message.$contains) {
      const searchTerm = query.message.$contains.toLowerCase();
      const searchWords = searchTerm.split(/[\s\.,!?;:'"(){}\[\]]+/);
      let result = null;

      for (const word of searchWords) {
        const wordResult = this.invertedIndex.get(word) || new Set();
        if (result === null) {
          result = new Set(wordResult);
        } else {
          result = new Set([...result].filter((id) => wordResult.has(id)));
        }
      }

      if (result === null) {
        return new Set();
      }

      // Post-filtering to ensure the full phrase is present
      return new Set(
        [...result].filter((id) =>
          this.logs[id].message.toLowerCase().includes(searchTerm)
        )
      );
    }

    if (query.timestamp) {
      const { $gte, $lte } = query.timestamp;
      const start = parseISO($gte);
      const end = parseISO($lte);
      const result = new Set();
      for (let i = 0; i < this.logs.length; i++) {
        if (isWithinInterval(this.logs[i].timestamp, { start, end })) {
          result.add(i);
        }
      }
      return result;
    }

    return new Set(this.logs.map((_, i) => i));
  }
}

module.exports = LogAnalytics;

// const { isWithinInterval, parseISO } = require("date-fns");

// /**
//  * A log analytics engine that can store and query log entries efficiently.
//  */
// class LogAnalytics {
//   constructor() {
//     this.logs = [];
//     this.logTypeIndex = new Map();
//     this.invertedIndex = new Map();
//   }

//   /**
//    * Adds a new log entry to the storage.
//    *
//    * @param {LogEntry} log The log entry to add.
//    */
//   addLog(log) {
//     const logId = this.logs.length;
//     // this.logs.push(log);
//     //shoring it as a string
//     const StringifyLog = JSON.stringify(log);
//     this.logs.push(StringifyLog);
//     //

//     if (!this.logTypeIndex.has(log.logType)) {
//       this.logTypeIndex.set(log.logType, []);
//     }
//     this.logTypeIndex.get(log.logType).push(logId);

//     const words = log.message.toLowerCase().split(/[\s\.,!?;:'"(){}\[\]]+/);
//     for (const word of words) {
//       if (!this.invertedIndex.has(word)) {
//         this.invertedIndex.set(word, new Set());
//       }
//       this.invertedIndex.get(word).add(logId);
//     }
//   }

//   /**
//    * Queries the stored logs based on a JSON query string.
//    *
//    * @param {string} jsonQuery The query in JSON format.
//    * @returns {LogEntry[]} A list of matching log entries, sorted by timestamp.
//    */
//   query(jsonQuery) {
//     const query = JSON.parse(jsonQuery);

//     let matchingLogIds = this.executeQuery(query);

//     const results = Array.from(matchingLogIds).map((id) => this.logs[id]);
//     results.sort((a, b) => a.timestamp - b.timestamp);
//     return results;
//   }

//   /**
//    * Executes a query recursively.
//    *
//    * @param {object} query The JSON query object.
//    * @returns {Set<number>} A set of log IDs that match the query.
//    */
//   executeQuery(query) {
//     if (query.$and) {
//       let result = null;
//       for (const condition of query.$and) {
//         const conditionResult = this.executeQuery(condition);
//         if (result === null) {
//           result = conditionResult;
//         } else {
//           result = new Set([...result].filter((id) => conditionResult.has(id)));
//         }
//       }
//       return result || new Set();
//     }

//     if (query.logType) {
//       return new Set(this.logTypeIndex.get(query.logType) || []);
//     }

//     if (query.message && query.message.$contains) {
//       const searchTerm = query.message.$contains.toLowerCase();
//       const searchWords = searchTerm.split(/[\s\.,!?;:'"(){}\[\]]+/);
//       let result = null;

//       for (const word of searchWords) {
//         const wordResult = this.invertedIndex.get(word) || new Set();
//         if (result === null) {
//           result = new Set(wordResult);
//         } else {
//           result = new Set([...result].filter((id) => wordResult.has(id)));
//         }
//       }

//       if (result === null) {
//         return new Set();
//       }

//       // Post-filtering to ensure the full phrase is present
//       return new Set(
//         [...result].filter((id) =>
//           this.logs[id].message.toLowerCase().includes(searchTerm)
//         )
//       );
//     }

//     if (query.timestamp) {
//       const { $gte, $lte } = query.timestamp;
//       const start = parseISO($gte);
//       const end = parseISO($lte);
//       const result = new Set();
//       for (let i = 0; i < this.logs.length; i++) {
//         if (isWithinInterval(this.logs[i].timestamp, { start, end })) {
//           result.add(i);
//         }
//       }
//       return result;
//     }

//     return new Set(this.logs.map((_, i) => i));
//   }
// }

// module.exports = LogAnalytics;
