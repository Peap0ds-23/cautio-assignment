const LogAnalytics = require('../src/LogAnalytics');
const LogParser = require('../src/LogParser');

describe('LogAnalytics', () => {
    let analytics;

    beforeEach(() => {
        analytics = new LogAnalytics();
        analytics.addLog(LogParser.parse("2025-08-03 09:15:32 [INFO] User 'alex' logged in successfully."));
        analytics.addLog(LogParser.parse("2025-08-03 09:16:01 [WARN] High memory usage detected: 85%"));
        analytics.addLog(LogParser.parse("2025-08-03 09:16:15 [ERROR] Failed to connect to database 'orders_db'."));
        analytics.addLog(LogParser.parse("2025-08-03 09:17:45 [INFO] Processed 150 records from message queue."));
        analytics.addLog(LogParser.parse("2025-08-03 09:18:05 [DEBUG] Checking cache for key 'user:alex'."));
        analytics.addLog(LogParser.parse("2025-08-03 09:18:22 [ERROR] Database connection timed out."));
    });

    test('should query by log type', () => {
        const query = JSON.stringify({ logType: 'ERROR' });
        const results = analytics.query(query);
        expect(results).toHaveLength(2);
        results.forEach(log => expect(log.logType).toBe('ERROR'));
    });

    test('should query by message content', () => {
        const query = JSON.stringify({ message: { $contains: 'database' } });
        const results = analytics.query(query);
        expect(results).toHaveLength(2);
        expect(results[0].message.toLowerCase()).toContain('database');
        expect(results[1].message.toLowerCase()).toContain('database');
    });

    test('should query by timestamp range', () => {
        const query = JSON.stringify({
            timestamp: {
                $gte: '2025-08-03T09:16:00',
                $lte: '2025-08-03T09:17:00',
            },
        });
        const results = analytics.query(query);
        expect(results).toHaveLength(2);
        expect(results[0].logType).toBe('WARN');
        expect(results[1].logType).toBe('ERROR');
    });

    test('should handle compound queries', () => {
        const query = JSON.stringify({
            $and: [
                { logType: 'INFO' },
                { message: { $contains: 'logged in' } },
            ],
        });
        const results = analytics.query(query);
        expect(results).toHaveLength(1);
        expect(results[0].message).toBe("User 'alex' logged in successfully.");
    });

    test('should return sorted results', () => {
        const query = JSON.stringify({ logType: 'ERROR' });
        const results = analytics.query(query);
        expect(results).toHaveLength(2);
        expect(results[0].timestamp.getTime()).toBeLessThan(results[1].timestamp.getTime());
    });

    test('should return no results if none found', () => {
        const query = JSON.stringify({ logType: 'FATAL' });
        const results = analytics.query(query);
        expect(results).toHaveLength(0);
    });
});