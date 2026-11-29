import {
    getAllBooks,
    getBookById,
    createBook,
    updateBook,
    deleteBook
} from '../models/books.js';

import { authorExists } from '../models/authors.js';

function isValidDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const [year, month, day] = value.split('-').map(Number);

    if (year < 1 || month < 1 || month > 12) {
        return false;
    }

    const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);

    const daysInMonth = [
        31, leapYear ? 29 : 28, 31, 30, 31, 30,
        31, 31, 30, 31, 30, 31
    ];

    return day >= 1 && day <= daysInMonth[month - 1];
}

// Get all books
export async function getBooksHandler(req, res) {
    try {
        const books = await getAllBooks();
        res.status(200).json(books);
    } catch (error) {
        console.error('Error retrieving books:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

// Get one book
export async function getBookByIdHandler(req, res) {
    try {
        const book = await getBookById(req.params.id);

        if (!book) {
            return res.status(404).json({ message: 'Book not found' });
        }

        res.status(200).json(book);
    } catch (error) {
        console.error('Error retrieving book:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

// Create a book
export async function createBookHandler(req, res) {
    try {
        const { id, authorId, title, publicationDate } = req.body || {};

        if (
            typeof id !== 'string' || !id.trim() ||
            typeof authorId !== 'string' || !authorId.trim() ||
            typeof title !== 'string' || !title.trim() ||
            typeof publicationDate !== 'string' ||
            !isValidDate(publicationDate) ||
            Object.keys(req.body || {}).some(
                field => !['id', 'authorId', 'title', 'publicationDate'].includes(field)
            )
        ) {
            return res.status(400).json({
                message: 'Valid id, authorId, title, and publicationDate are required'
            });
        }

        const bookId = id.trim();
        const bookAuthorId = authorId.trim();

        const existingBook = await getBookById(bookId);

        if (existingBook) {
            return res.status(400).json({
                message: 'Book ID already exists'
            });
        }

        if (!await authorExists(bookAuthorId)) {
            return res.status(400).json({
                message: 'Author not found'
            });
        }

        const book = {
            id: bookId,
            authorId: bookAuthorId,
            title: title.trim(),
            publicationDate
        };

        await createBook(book);

        res.status(201).json(book);
    } catch (error) {
        console.error('Error creating book:', error);

        if (error.code === 11000) {
            return res.status(400).json({
                message: 'Book ID already exists'
            });
        }

        res.status(500).json({ message: 'Internal server error' });
    }
}

// Update a book
export async function updateBookHandler(req, res) {
    try {
        const { authorId, title, publicationDate } = req.body || {};

        if (
            typeof authorId !== 'string' || !authorId.trim() ||
            typeof title !== 'string' || !title.trim() ||
            typeof publicationDate !== 'string' ||
            !isValidDate(publicationDate) ||
            Object.keys(req.body || {}).some(
                field => !['authorId', 'title', 'publicationDate'].includes(field)
            )
        ) {
            return res.status(400).json({
                message: 'Valid authorId, title, and publicationDate are required'
            });
        }

        if (!await authorExists(authorId.trim())) {
            return res.status(400).json({
                message: 'Author not found'
            });
        }

        const book = await updateBook(req.params.id, {
            authorId: authorId.trim(),
            title: title.trim(),
            publicationDate
        });

        if (!book) {
            return res.status(404).json({ message: 'Book not found' });
        }

        res.status(200).json(book);
    } catch (error) {
        console.error('Error updating book:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

// Delete a book
export async function deleteBookHandler(req, res) {
    try {
        const result = await deleteBook(req.params.id);

        if (result.deletedCount === 0) {
            return res.status(404).json({ message: 'Book not found' });
        }

        res.status(204).send();
    } catch (error) {
        console.error('Error deleting book:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}