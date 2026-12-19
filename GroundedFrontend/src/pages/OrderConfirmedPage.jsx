import { Link, useLocation, useParams } from 'react-router-dom';
import OrderConfirmation from '../components/OrderConfirmation.jsx';
import { recallOrder } from '../utils/lastOrder.js';

export default function OrderConfirmedPage() {
  const { orderId } = useParams();
  const { state } = useLocation();

  // Right after checkout the order arrives with the page change. After a
  // refresh we use the copy remembered for this browser tab.
  const order =
    state?.order && state.order.id === orderId.toUpperCase() ? state.order : recallOrder(orderId);

  return (
    <section className="min-h-[60vh] bg-cream py-16 pb-[100px]">
      <div className="wrap">
        {order ? (
          <OrderConfirmation order={order} />
        ) : (
          <div className="mx-auto max-w-[520px] text-center">
            <h1 className="text-[2rem]">Your order is placed</h1>
            <p className="mt-3 text-roast">
              To see its details, enter your order number and the email you used at checkout.
            </p>
            <Link to={`/track/${orderId}`} className="btn btn-primary mt-7">
              Track this order
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}