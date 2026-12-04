import { getDb } from '../../lib/db';
import { revalidatePath } from "next/cache";

export const revalidate = 60;

export default async function Equipment() {
    const db = await getDb();
    const items = await db.all(
        'SELECT * FROM items'
    );

    return (
        <div className='mx-3'>
            <h1>Available Equipment</h1>

            <table className="table table-striped table-bordered">
                <thead>
                    <tr>
                        <th scope="col">Item</th>
                        <th scope="col">Category</th>
                        <th scope="col">Available</th>
                        <th scope="col">Total Stock</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map((item) => (
                        <tr key={item.item_id}>
                            <td scope="row">{item.name}</td>
                            <td>{item.category}</td>
                            <td style={{color: item.available == 0 ? 'red' : ''}}>
                                {item.available}
                            </td>
                            <td>{item.stock}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
