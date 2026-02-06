import { WebClient } from "@slack/web-api";

export interface SlackConfig {
  token: string;
  channel: string;
}

export class SlackNotifier {
  private client: WebClient;
  private channel: string;

  constructor(config: SlackConfig) {
    this.client = new WebClient(config.token);
    this.channel = config.channel;
  }

  async sendMessage(text: string): Promise<void> {
    try {
      await this.client.chat.postMessage({
        channel: this.channel,
        text,
      });
    } catch (error) {
      console.error("Error sending Slack message:", error);
      throw error;
    }
  }

  async sendPendingOrderAlert(
    orderNumber: string,
    customerName: string,
    phone: string,
    daysPending: number,
  ): Promise<void> {
    const message =
      `🚨 *Pending Order Alert*\n` +
      `Order #${orderNumber} has been pending for ${daysPending} days\n` +
      `Customer: ${customerName}\n` +
      `Phone: ${phone || "N/A"}\n` +
      `_Action required: Please follow up with the customer_`;

    await this.sendMessage(message);
  }
}
