import { useEffect, useState } from 'react';
import api from '../services/api';

function Dashboard() {
    const [dashboard, setDashboard] = useState(null);

    useEffect(() => {
        carregarDashboard();
    }, []);

    async function carregarDashboard() {
        const response = await api.get('/compras/dashboard');
        setDashboard(response.data);
    }

    if (!dashboard) {
        return <h1>Carregando...</h1>;
    }

    return (
        <div>
            <h1>Card Tracker</h1>

            <p>Total investido: R$ {dashboard.total_investido}</p>
            <p>Valor atual: R$ {dashboard.valor_atual}</p>
            <p>Lucro/Prejuízo: R$ {dashboard.lucro_prejuizo}</p>
            <p>Rentabilidade: {dashboard.rentabilidade_percentual}%</p>
        </div>
    );
}

export default Dashboard;