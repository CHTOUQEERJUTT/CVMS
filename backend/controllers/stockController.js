const stockService = require('../services/stockService');

async function getAll(req, res, next) {
  try {
    const stock = await stockService.listStock(req.user);
    res.json(stock);
  } catch (err) {
    next(err);
  }
}

async function createOrSet(req, res, next) {
  try {
    const stock = await stockService.addOrCreateStock(req.body, req.user);
    res.status(201).json(stock);
  } catch (err) {
    next(err);
  }
}

async function updateQuantity(req, res, next) {
  try {
    const updated = await stockService.updateStockQuantity(
      req.params.stockId,
      req.body,
      req.user
    );
    res.json(updated);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAll, createOrSet, updateQuantity };
