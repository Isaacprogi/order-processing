const EventEmitter = require("events");
const stockData = require("./stock-list.json");

class OrderProcessor extends EventEmitter {
  constructor() {
    super();
  }

  placeOrder(orderData) {
    orderData.forEach((order) => {
      const { orderNumber, lineItems } = order;

      this.emit("PROCESSING_STARTED", orderNumber);

      if (!lineItems || lineItems.length === 0) {
        this.emit("PROCESSING_FAILED", {
          orderNumber,
          reason: "LINEITEMS_EMPTY",
        });
        return;
      }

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

      this.emit("PROCESSING_SUCCESS", orderNumber);
    });
  }
}

module.exports = OrderProcessor;