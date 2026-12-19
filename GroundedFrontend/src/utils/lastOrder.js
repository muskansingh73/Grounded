const KEY = 'grounded.lastOrder';

export function rememberOrder(order) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(order));
  } catch {
    // storage blocked: the confirmation page just needs the page not to be refreshed
  }
}

export function recallOrder(id) {
  try {
    const order = JSON.parse(sessionStorage.getItem(KEY));
    return order && order.id === String(id).toUpperCase() ? order : null;
  } catch {
    return null;
  }
}