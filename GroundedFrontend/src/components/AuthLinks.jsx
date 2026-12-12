import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Shows "Log in / Register" for visitors, or "Hi, Name / Sign out" once signed in.
// Used in the header (desktop), and with `mobile` inside the phone menu.
export default function AuthLinks({ mobile = false }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    await logout();
    navigate('/');
  }

  const content = user ? (
    <>
      {user.role === 'admin' && (
        <Link to="/admin" className="text-[0.95rem] font-medium text-roast hover:text-espresso">
          Admin
        </Link>
      )}
      <span className="text-[0.95rem] font-medium text-espresso">Hi, {user.name.split(' ')[0]}</span>
      <button
        type="button"
        onClick={handleSignOut}
        className="btn btn-outline btn-small"
      >
        Sign out
      </button>
    </>
  ) : (
    <>
      <Link to="/login" className="text-[0.95rem] font-medium text-roast hover:text-espresso">
        Log in
      </Link>
      <Link to="/register" className="btn btn-outline btn-small">
        Register
      </Link>
    </>
  );

  if (mobile) return content;
  return <div className="flex items-center gap-3.5 [@media(max-width:900px)]:hidden">{content}</div>;
}