import { Link } from 'react-router-dom';

function Navbar() {
    return (
        <nav>
            <Link to="/">Dashboard</Link> |{' '}
            <Link to="/cards">Cartas</Link> |{' '}
            <Link to="/compras">Compras</Link> |{' '}
            <Link to="/portfolio">Portfolio</Link>
        </nav>
    );
}

export default Navbar;