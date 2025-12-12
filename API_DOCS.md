# Booklog API Documentation

## Base URL
```
http://localhost:3000/api
```

---

## 📚 Books API

### Create Book
```http
POST /api/books
Content-Type: application/json

{
  "title": "Book Title",
  "author": "Author Name",
  "isbn": "1234567890",
  "publisher": "Publisher Name",
  "published_at": "2024-01-01",
  "cover_url": "https://example.com/cover.jpg"
}
```

### Get All Books
```http
GET /api/books?search=keyword&author=name&page=1&limit=20
```

### Get Book by ID
```http
GET /api/books/:id
```

### Update Book
```http
PATCH /api/books/:id
Content-Type: application/json

{
  "title": "Updated Title"
}
```

### Delete Book
```http
DELETE /api/books/:id
```

---

## 📖 Reading Logs API

### Create Reading Log
```http
POST /api/reading-logs
Content-Type: application/json

{
  "userId": "user-uuid",
  "bookId": "book-uuid",
  "status": "READING",
  "startedAt": "2024-01-01",
  "currentPage": 0,
  "totalPages": 300
}
```

### Get All Reading Logs
```http
GET /api/reading-logs?userId=user-uuid&status=READING&page=1&limit=20
```

### Get Current Reading
```http
GET /api/reading-logs/current/:userId
```

### Get Completed Books
```http
GET /api/reading-logs/completed/:userId?page=1&limit=20
```

### Get To-Read List
```http
GET /api/reading-logs/to-read/:userId
```

### Get Reading Log by ID
```http
GET /api/reading-logs/:id
```

### Update Reading Log
```http
PATCH /api/reading-logs/:id
Content-Type: application/json

{
  "status": "READING",
  "currentPage": 150,
  "rating": 5,
  "review": "Great book!"
}
```

### Update Progress
```http
PATCH /api/reading-logs/:id/progress
Content-Type: application/json

{
  "currentPage": 150,
  "totalPages": 300,
  "lastLocation": "Chapter 10",
  "totalMinutes": 120
}
```

### Finish Reading
```http
PATCH /api/reading-logs/:id/finish
Content-Type: application/json

{
  "finishedAt": "2024-01-15",
  "rating": 5,
  "review": "Amazing book!"
}
```

### Delete Reading Log
```http
DELETE /api/reading-logs/:id
```

---

## 🎯 Reading Goals API

### Create Goal
```http
POST /api/reading-goals
Content-Type: application/json

{
  "userId": "user-uuid",
  "period": "올해",
  "targetBooks": 30,
  "targetPages": 10000,
  "startDate": "2024-01-01",
  "endDate": "2024-12-31"
}
```

### Get All Goals
```http
GET /api/reading-goals?userId=user-uuid
```

### Get Current Goal
```http
GET /api/reading-goals/current/:userId
```

### Get Goal Progress
```http
GET /api/reading-goals/:id/progress
```

### Get Goal by ID
```http
GET /api/reading-goals/:id
```

### Update Goal
```http
PATCH /api/reading-goals/:id
Content-Type: application/json

{
  "targetBooks": 40,
  "isActive": true
}
```

### Delete Goal
```http
DELETE /api/reading-goals/:id
```

---

## 🏅 Achievements API

### Get All Achievements
```http
GET /api/achievements
```

### Get Achievement by ID
```http
GET /api/achievements/:id
```

### Get Unlocked Achievements
```http
GET /api/achievements/unlocked/:userId
```

### Get Recent Achievements
```http
GET /api/achievements/recent/:userId?limit=4
```

### Create Achievement
```http
POST /api/achievements
Content-Type: application/json

{
  "key": "streak",
  "name": "연속 독서",
  "description": "7일 연속 독서 기록",
  "icon": "local_fire_department"
}
```

### Seed Default Achievements
```http
POST /api/achievements/seed
```

### Unlock Achievement
```http
POST /api/achievements/unlock
Content-Type: application/json

{
  "userId": "user-uuid",
  "achievementId": "achievement-uuid"
}
```

---

## 📊 Statistics API

### Get Summary Statistics
```http
GET /api/statistics/summary/:userId
```

Response:
```json
{
  "totalBooks": 25,
  "completedBooks": 15,
  "currentlyReading": 3,
  "toRead": 7,
  "totalPages": 4500,
  "totalMinutes": 3600,
  "totalHours": 60,
  "averageRating": 4.3
}
```

### Get Yearly Statistics
```http
GET /api/statistics/yearly/:userId?year=2024
```

### Get Monthly Statistics
```http
GET /api/statistics/monthly/:userId?year=2024&month=12
```

### Get Reading Streak
```http
GET /api/statistics/streak/:userId
```

Response:
```json
{
  "currentStreak": 15,
  "longestStreak": 30
}
```

---

## Status Codes

- `200 OK` - Success
- `201 Created` - Resource created
- `400 Bad Request` - Invalid request
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource already exists
- `500 Internal Server Error` - Server error

## Reading Log Status Values

- `READING` - Currently reading
- `COMPLETED` - Finished reading
- `TO_READ` - Want to read
- `STOPPED` - Stopped reading

## Rating Values

- Minimum: `1`
- Maximum: `5`
