import { useEffect, useState } from 'react';
import api from '../services/api';

function Cards() {

    const [cards, setCards] = useState([]);

    useEffect(() => {
        carregarCards();
    }, []);

    async function carregarCards() {
        try {
            const response = await api.get('/cards');

            setCards(response.data);
        } catch (error) {
            console.error(error);
        }
    }

    return (
        <div>
            <h1>Cartas</h1>

            <table border="1" cellPadding="10">
                <thead>
                    <tr>
                        <th>Nome</th>
                        <th>Código</th>
                        <th>Jogo</th>
                        <th>Set</th>
                        <th>Raridade</th>
                    </tr>
                </thead>

                <tbody>
                    {cards.map(card => (
                        <tr key={card.id_card}>
                            <td>{card.nome}</td>
                            <td>{card.codigo}</td>
                            <td>{card.jogo}</td>
                            <td>{card.set_name}</td>
                            <td>{card.raridade}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default Cards;