import {
    getAllAuthors,
    getAuthorById,
    createAuthor,
    updateAuthor,
    hasBooksByAuthor,
    deleteAuthor
} from '../models/authors.js';

// Get all authors
export async function getAuthorsHandler(req, res) {
    try {
        const authors = await getAllAuthors();
        res.status(200).json(authors);
    } catch (error) {
        console.error('Error retrieving authors:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

// Get one author
export async function getAuthorByIdHandler(req, res) {
    try {
        const author = await getAuthorById(req.params.id);

        if (!author) {
            return res.status(404).json({ message: 'Author not found' });
        }

        res.status(200).json(author);
    } catch (error) {
        console.error('Error retrieving author:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

// Create an author
export async function createAuthorHandler(req, res) {
    try {
        const { id, name, birthYear } = req.body || {};

        if (
            typeof id !== 'string' || !id.trim() ||
            typeof name !== 'string' || !name.trim() ||
            !Number.isInteger(birthYear) || birthYear <= 0 ||
            Object.keys(req.body || {}).some(
                field => !['id', 'name', 'birthYear'].includes(field)
            )
        ) {
            return res.status(400).json({
                message: 'Valid id, name, and birthYear are required'
            });
        }

        const authorId = id.trim();
        const authorName = name.trim();

        const existingAuthor = await getAuthorById(authorId);

        if (existingAuthor) {
            return res.status(400).json({
                message: 'Author ID already exists'
            });
        }

        const author = {
            id: authorId,
            name: authorName,
            birthYear
        };

        await createAuthor(author);

        res.status(201).json(author);
    } catch (error) {
        console.error('Error creating author:', error);

        if (error.code === 11000) {
            return res.status(400).json({
                message: 'Author ID already exists'
            });
        }

        res.status(500).json({ message: 'Internal server error' });
    }
}

// Update an author
export async function updateAuthorHandler(req, res) {
    try {
        const { name, birthYear } = req.body || {};

        if (
            typeof name !== 'string' || !name.trim() ||
            !Number.isInteger(birthYear) || birthYear <= 0 ||
            Object.keys(req.body || {}).some(
                field => !['name', 'birthYear'].includes(field)
            )
        ) {
            return res.status(400).json({
                message: 'Valid name and birthYear are required'
            });
        }

        const author = await updateAuthor(req.params.id, {
            name: name.trim(),
            birthYear
        });

        if (!author) {
            return res.status(404).json({ message: 'Author not found' });
        }

        res.status(200).json(author);
    } catch (error) {
        console.error('Error updating author:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

// Delete an author
export async function deleteAuthorHandler(req, res) {
    try {
        const author = await getAuthorById(req.params.id);

        if (!author) {
            return res.status(404).json({ message: 'Author not found' });
        }

        const hasBooks = await hasBooksByAuthor(req.params.id);

        if (hasBooks) {
            return res.status(409).json({
                message: 'Cannot delete author because books are associated with this author'
            });
        }

        await deleteAuthor(req.params.id);

        res.status(204).send();
    } catch (error) {
        console.error('Error deleting author:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}