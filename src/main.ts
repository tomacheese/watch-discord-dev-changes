import { Logger } from '@book000/node-utils'
import { Configuration } from './config'
import { Crawler } from './crawler'

async function main() {
  const logger = Logger.configure('main')
  const config = new Configuration('data/config.json')
  config.load()
  if (!config.validate()) {
    logger.error('❌ Configuration is invalid')
    logger.error(
      `💡 Missing check(s): ${config.getValidateFailures().join(', ')}`
    )
    return
  }

  logger.info('🤖 Starting watch-discord-dev-changes')
  const crawler = new Crawler(config)
  // As PID 1 in the container, Node ignores SIGTERM unless a handler exists.
  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.once(signal, () => {
      logger.info(`🛑 Received ${signal}, stopping`)
      crawler.stop()
    })
  }
  await crawler.start()
}

;(async () => {
  try {
    await main()
  } catch (error) {
    Logger.configure('main').error('Error', error as Error)
    // eslint-disable-next-line unicorn/no-process-exit
    process.exit(1)
  }
})()
