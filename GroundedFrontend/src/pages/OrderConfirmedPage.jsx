import { Link, useParams } from 'react-router-dom';
import { useOrders } from '../context/OrderContext.jsx';
import OrderConfirmation from '../components/OrderConfirmation.jsx';

export default function OrderConfirmedPage() {
  const { orderId } = useParams();
  const { getOrder } = useOrders();
  const order = getOrder(orderId);

  return (
    <section className="min-h-[60vh] bg-cream py-16 pb-[100px]">
      <div className="wrap">
        {order ? (
          <OrderConfirmation order={order} />
        ) : (
          <div className="mx-auto max-w-[520px] text-center">
            <h1 className="text-[2rem]">We could not find that order</h1>
            <p className="mt-3 text-roast">
              Orders are saved in the browser you placed them from.
            </p>
            <Link to="/track" className="btn btn-primary mt-7">
              Track an order
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}