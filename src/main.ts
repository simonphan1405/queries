import { open } from "sqlite";
import sqlite3 from "sqlite3";

import { createSchema } from "./schema";
import { SlackNotifier } from "./slack";
import { getPendingOrders } from "./queries/order_queries";

async function main() {
  const db = await open({
    filename: "ecommerce.db",
    driver: sqlite3.Database,
  });

  await createSchema(db, true);

  // Check for pending orders older than 3 days
  await checkPendingOrders(db);

  await db.close();
}

async function checkPendingOrders(db: any) {
  const slackToken = process.env.SLACK_BOT_TOKEN;

  if (!slackToken) {
    console.warn("SLACK_BOT_TOKEN not set - skipping Slack notifications");
    return;
  }

  const slack = new SlackNotifier({
    token: slackToken,
    channel: "#order-alerts",
  });

  try {
    const pendingOrders = await getPendingOrders(db, 3);

    if (pendingOrders.length === 0) {
      console.log("No pending orders older than 3 days found");
      return;
    }

    console.log(
      `Found ${pendingOrders.length} pending order(s) older than 3 days`,
    );

    for (const order of pendingOrders) {
      await slack.sendPendingOrderAlert(
        order.order_number,
        order.customer_name,
        order.phone,
        order.days_pending,
      );
      console.log(`Sent alert for order ${order.order_number}`);
    }
  } catch (error) {
    console.error("Error checking pending orders:", error);
  }
}

main();
