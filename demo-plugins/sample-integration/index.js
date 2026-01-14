export default {
  async onLoad(context) {
    context.logger.info('sample-integration plugin loaded');
  },
  
  async onUnload(context) {
    context.logger.info('sample-integration plugin unloaded');
  }
};