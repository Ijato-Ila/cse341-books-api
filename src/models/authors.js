import { getDb } from '../database.js';

export async function getAllAuthors() {
    const db = getDb();

    return await db.collection('authors')
        .find({}, { projection: { _id: 0 } })
        .toArray();
}

export async function getAuthorById(authorId) {
    const db = getDb();

    return await db.collection('authors')
        .findOne({ id: authorId }, { projection: { _id: 0 } });
}

export async function authorExists(authorId) {
    const db = getDb();

    const author = await db.collection('authors')
        .findOne({ id: authorId });

    return Boolean(author);
}

export async function createAuthor(author) {
    const db = getDb();

    return await db.collection('authors').insertOne({ ...author });
}

export async function updateAuthor(authorId, author) {
    const db = getDb();

    const result = await db.collection('authors')
        .updateOne(
            { id: authorId },
            { $set: author }
        );

    if (result.matchedCount === 0) {
        return null;
    }

    return await getAuthorById(authorId);
}

export async function hasBooksByAuthor(authorId) {
    const db = getDb();

    const book = await db.collection('books')
        .findOne({ authorId });

    return Boolean(book);
}

export async function deleteAuthor(authorId) {
    const db = getDb();

    return await db.collection('authors')
        .deleteOne({ id: authorId });
}