import { getDb } from '../database.js';

export async function getAllBooks() {
    const db = getDb();

    return await db.collection('books')
        .find({}, { projection: { _id: 0 } })
        .toArray();
}

export async function getBookById(bookId) {
    const db = getDb();

    return await db.collection('books')
        .findOne({ id: bookId }, { projection: { _id: 0 } });
}

export async function createBook(book) {
    const db = getDb();

    await db.collection('books').insertOne({ ...book });

    return book;
}

export async function updateBook(bookId, book) {
    const db = getDb();

    const result = await db.collection('books')
        .updateOne(
            { id: bookId },
            {
                $set: book,
                $unset: { author: '' }
            }
        );

    if (result.matchedCount === 0) {
        return null;
    }

    return await getBookById(bookId);
}

export async function deleteBook(bookId) {
    const db = getDb();

    return await db.collection('books')
        .deleteOne({ id: bookId });
}