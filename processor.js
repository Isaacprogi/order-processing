const EventEmitter = require("events");
const stockData = require("./stock-list.json");

class OrderProcessor extends EventEmitter {
  constructor() {
    super();
  }

  placeOrder(orderData) {
    // normalize input → always an array
    const orders = Array.isArray(orderData) ? orderData : [orderData];

    orders.forEach((order) => {
      const { orderNumber, lineItems } = order;

      // PROCESSING_STARTED
      this.emit("PROCESSING_STARTED", orderNumber);

      // check empty lineItems
      if (!lineItems || lineItems.length === 0) {
        this.emit("PROCESSING_FAILED", {
          orderNumber,
          reason: "LINEITEMS_EMPTY",
        });
        return;
      }

      // validate stock
      for (let item of lineItems) {
        const stockItem = stockData.find(
          (stock) => stock.id === item.itemId
        );

        if (!stockItem || item.quantity > stockItem.stock) {
          this.emit("PROCESSING_FAILED", {
            orderNumber,
            itemId: item.itemId,
            reason: "INSUFFICIENT_STOCK",
          });
          return;
        }
      }

      // success
      this.emit("PROCESSING_SUCCESS", orderNumber);
    });
  }
}

module.exports = OrderProcessor;