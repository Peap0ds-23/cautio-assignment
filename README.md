# Log Analytics Engine:

## **1\. Problem Statement for the Candidate**

You are tasked with building the core components of a log analytics engine in NodeJS. You will be provided with a stream of NGINX-like log entries. Your program must parse these logs, store them in an efficient data structure, and provide a mechanism to query the stored logs based on specific criteria.

The primary focus of this task is on the **efficiency of storage** and the **time complexity of insertion and querying**.

You will be given a **LogAnalytics** class with two primary methods to implement:

- void addLog(LogEntry log): To add a parsed log entry to your storage system.
- List\<LogEntry\> query(String jsonQuery): To execute a query against the stored logs and return the matching entries.

A LogParser and a LogEntry record will be provided to handle the parsing of raw log strings. You do not need to write the log parsing or JSON parsing logic. Your goal is to design the data structures that power the addLog and query methods.

## **2\. Log and Query Format**

Log Entry Format:  
Each log line follows a strict format:

```
YYYY-MM-DD HH:MM:SS [LOG_TYPE] The log message text.
```

- **Timestamp:** YYYY-MM-DD HH:MM:SS (24-hour format)
- **Log Type:** An uppercase string like INFO, WARN, ERROR, DEBUG.
- **Message:** The rest of the line is the free-form log message.

### **Example Log Entries:**

```
2025-08-03 09:15:32 [INFO] User 'alex' logged in successfully.
2025-08-03 09:16:01 [WARN] High memory usage detected: 85%
2025-08-03 09:16:15 [ERROR] Failed to connect to database 'orders_db'.
2025-08-03 09:17:45 [INFO] Processed 150 records from message queue.
2025-08-03 09:18:05 [DEBUG] Checking cache for key 'user:alex'.
2025-08-03 09:18:22 [ERROR] Database connection timed out.
```

### **Query Format (JSON):**

Queries are represented as JSON objects, similar to MongoDB queries. The system should support querying by logType, timestamp (range), and message (contains).

#### **Simple Equality:**

```
  {"logType": "ERROR"}
```

#### **Timestamp Range Query:** Uses $gte (greater than or equal) and $lte (less than or equal).

```
  {"timestamp": {"$gte": "2025-08-03 09:16:00", "$lte": "2025-08-03 09:17:00"}}
```

#### **Message Content Query:** Uses $contains.

```
  {"message": {"$contains": "database"}}
```

#### **Compound Query:** Uses $and to combine multiple conditions.

```
  {"$and": [{"logType": "WARN"}, {"message": {"$contains": "memory"}}]}
```

# Node.js Log Analytics Engine

This project is a simple log analytics engine written in Node.js. It can parse log entries, store them, and query them based on log type and timestamp.

## Prerequisites

- Node.js 18 or higher
- npm

## How to Run

1.  **Clone the repository**

2.  **Navigate to the `nodejs` directory:**

    ```sh
    cd nodejs
    ```

3.  **Install dependencies:**

    ```sh
    npm install
    ```

4.  **Run the tests:**
    ```sh
    npm test
    ```

## Project Structure

- `src/`: Contains the main source code.
  - `LogEntry.js`: A class representing a single log entry.
  - `LogParser.js`: A utility class to parse log strings.
  - `LogAnalytics.js`: The main class for storing and querying logs.
- `tests/`: Contains the unit tests.
  - `LogAnalytics.test.js`: Jest tests for the `LogAnalytics` class.
- `package.json`: The Node.js project configuration file.
- `.gitignore`: Specifies files to be ignored by Git.
