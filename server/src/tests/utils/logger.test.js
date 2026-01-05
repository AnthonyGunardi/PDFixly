const winston = require('winston');


jest.mock('winston', () => {
    const mLogger = {
        add: jest.fn(),
        info: jest.fn(),
        error: jest.fn(),
        warn: jest.fn(),
    };
    return {
        format: {
            combine: jest.fn(),
            timestamp: jest.fn(),
            errors: jest.fn(),
            json: jest.fn(),
            colorize: jest.fn(),
            simple: jest.fn(),
        },
        transports: {
            File: jest.fn(),
            Console: jest.fn(),
        },
        createLogger: jest.fn(() => mLogger),
    };
});

describe('Logger', () => {
    let originalEnv;

    beforeEach(() => {
        originalEnv = process.env.NODE_ENV;
        jest.resetModules();
        jest.clearAllMocks();
    });

    afterEach(() => {
        process.env.NODE_ENV = originalEnv;
    });

    it('should create logger', () => {
        const winston = require('winston'); // Re-require after resetModules
        require('../../utils/logger');
        expect(winston.createLogger).toHaveBeenCalled();
    });

    it('should add console transport in development', () => {
        process.env.NODE_ENV = 'development';
        const logger = require('../../utils/logger');
        expect(logger.add).toHaveBeenCalled(); 
    });
    
    it('should not add console transport in test', () => {
        process.env.NODE_ENV = 'test';
        const logger = require('../../utils/logger');
        expect(logger.add).not.toHaveBeenCalled(); 
    });
});
