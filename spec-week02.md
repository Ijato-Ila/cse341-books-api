# Books API Week 02 Spec - Version 1

## Feature 1: Book CRUD Operations and Author References

### Goal
Update the existing Week 01 book API so book documents include a reference to an author and the API supports all CRUD operations for books. Every book route must be documented and testable in Swagger.

### Data Model
Book documents will be stored in the `books` collection.

Required book fields:
- `id`: string, required, custom id such as `b1`
- `authorId`: string, required, references the `id` field of an author document
- `title`: string, required
- `publicationDate`: string, required

Books will continue to use custom string ids instead of MongoDB `_id` values for route parameters.

### Relationship to Authors
Each book will identify its author with an `authorId` field. The value of `authorId` must match the custom `id` value of an existing author document.

When creating or updating a book, the API should reject the request with a `400` status code if the submitted `authorId` does not match an existing author.

### Routes

#### GET /books
Purpose: Return all books.

Success:
- Status code: `200`
- Response body: an array of book objects

Errors:
- `500` if an unexpected server or database error occurs

#### GET /books/:id
Purpose: Return one book by its custom id.

Success:
- Status code: `200`
- Response body: the matching book object

Errors:
- `404` if no book exists with that id
- `500` if an unexpected server or database error occurs

#### POST /books
Purpose: Create a new book.

Request body:

    {
      "id": "b4",
      "authorId": "a1",
      "title": "Example Book Title",
      "publicationDate": "2026-01-15"
    }

Success:
- Status code: `201`
- Response body: the newly created book object

Errors:
- `400` if a required field is missing
- `400` if the `id` already exists
- `400` if the `authorId` does not match an existing author
- `500` if an unexpected server or database error occurs

#### PUT /books/:id
Purpose: Update an existing book.

Request body:

    {
      "authorId": "a2",
      "title": "Updated Book Title",
      "publicationDate": "2026-02-20"
    }

Success:
- Status code: `200`
- Response body: the updated book object

Errors:
- `400` if a required field is missing
- `400` if the `authorId` does not match an existing author
- `404` if no book exists with that id
- `500` if an unexpected server or database error occurs

#### DELETE /books/:id
Purpose: Delete an existing book.

Success:
- Status code: `204`
- Response body: none

Errors:
- `404` if no book exists with that id
- `500` if an unexpected server or database error occurs

### Swagger Documentation
Swagger must document every book route.

### Deployment Expectations
After implementation, the book routes must work locally and from the deployed Render application. The deployed Swagger page at `/api-docs` must allow someone to test every book route from the browser.

---

## Feature 2: Author CRUD Operations

### Goal
Create an authors collection and an API that supports creating, reading, updating, and deleting author documents. Every author route must be documented and testable in Swagger.

### Data Model
Author documents will be stored in the `authors` collection.

Required author fields:
- `id`: string, required, custom id such as `a1`
- `name`: string, required
- `birthYear`: number, required

Authors will use custom string IDs instead of MongoDB `_id` values for route parameters.

### Relationship to Books
Books will reference authors through the `authorId` field.

An author can have multiple books associated with them.

An author cannot be deleted while books still reference their ID. The API will return `409 Conflict` if a client attempts to delete an author who still has books.

### Routes

#### GET /authors
Purpose: Return all authors.

Success:
- Status code: `200`
- Response body: an array of author objects.

Errors:
- `500` if an unexpected server or database error occurs.

#### GET /authors/:id
Purpose: Return one author by their custom ID.

Success:
- Status code: `200`
- Response body: the matching author object.

Errors:
- `404` if no author exists with that ID.
- `500` if an unexpected server or database error occurs.

#### POST /authors
Purpose: Create a new author.

Request body:

    {
      "id": "a4",
      "name": "Example Author",
      "birthYear": 1980
    }

Success:
- Status code: `201`
- Response body: the newly created author object.

Errors:
- `400` if a required field is missing.
- `400` if the author ID already exists.
- `500` if an unexpected server or database error occurs.

#### PUT /authors/:id
Purpose: Update an existing author.

Request body:

    {
      "name": "Updated Author",
      "birthYear": 1981
    }

Success:
- Status code: `200`
- Response body: the updated author object.

Errors:
- `400` if a required field is missing.
- `404` if no author exists with that ID.
- `500` if an unexpected server or database error occurs.

#### DELETE /authors/:id
Purpose: Delete an existing author.

Success:
- Status code: `204`
- Response body: none.

Errors:
- `404` if no author exists with that ID.
- `409` if the author still has books associated with them.
- `500` if an unexpected server or database error occurs.

### Swagger Documentation
Swagger must document every author route, including request bodies for POST and PUT operations.

### Deployment Expectations
After implementation, all author routes must work locally and from the deployed Render application. The deployed Swagger page at `/api-docs` must allow someone to test every author route from the browser.



# Version 2 — Validation, Data Integrity, and Error Handling

This version adds clarification to the Version 1 specification to make the API's expected behaviour more consistent and reliable.

## 1. Data Validation

### Authors
- `id` must be a non-empty string.
- `name` must be a non-empty string.
- `birthYear` must be a positive integer.
- Leading and trailing whitespace should be removed from string inputs.
- The API must reject requests with missing or invalid required fields.

### Books
- `id` must be a non-empty string.
- `authorId` must be a non-empty string.
- `title` must be a non-empty string.
- `publicationDate` must be a valid date in `YYYY-MM-DD` format.
- The referenced `authorId` must belong to an existing author.
- The API must reject requests with missing or invalid required fields.

## 2. Create and Update Behaviour

- POST requests must check whether the custom ID already exists before inserting a document.
- Duplicate IDs must return HTTP 400.
- PUT requests must require all fields specified for that resource.
- The resource ID in the URL must be used when updating a document. The request body must not change the resource ID.
- Only the fields defined in the API specification should be accepted.

## 3. Author and Book Relationship

- Every book must reference an existing author through `authorId`.
- When creating or updating a book, the API must verify that the referenced author exists.
- An author must not be deleted while books still reference that author.
- Attempting to delete an author who has associated books must return HTTP 409.
- Deleting an author must not automatically delete its associated books.

## 4. Database and API Responses

- MongoDB's internal `_id` field must not be exposed in API responses.
- Successful GET requests must return the requested resource or an array of resources.
- Successful POST requests must return HTTP 201 and the created resource.
- Successful PUT requests must return HTTP 200 and the updated resource.
- Successful DELETE requests must return HTTP 204 with no response body.
- Error responses should use a consistent JSON format:

`{"message": "Descriptive error message"}`

- Unexpected server or database errors must return HTTP 500 with a safe, general error message. Internal database details must not be exposed to clients.

## 5. Swagger Documentation

- Every Books and Authors endpoint must have Swagger documentation.
- POST and PUT endpoints must document their required request bodies.
- Each endpoint must document its expected success and error status codes.
- Documented request fields and response structures must match the actual implementation.

## 6. Testing Requirements

The implementation must be tested for:
- Retrieving all books and authors.
- Retrieving an individual book and author.
- Creating books and authors.
- Updating books and authors.
- Deleting books and authors.
- Missing required fields.
- Duplicate IDs.
- Invalid author references.
- Attempting to delete an author who still has associated books.
- Requests for resources that do not exist.

All endpoints must also be tested through the Swagger UI.