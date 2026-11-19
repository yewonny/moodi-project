import { Link } from 'react-router-dom';
export default function Button({ children, to, variant = 'primary', className = '', onClick, type = 'button', disabled = false }) {
  const classes = `button button-${variant} ${className}`.trim();
  return to ? <Link className={classes} to={to} onClick={onClick}>{children}</Link> : <button className={classes} type={type} onClick={onClick} disabled={disabled}>{children}</button>;
}
