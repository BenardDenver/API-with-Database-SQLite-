const express = require('express')
const app = express()
const port = 3000
const sqlite3 = require('sqlite3').verbose()




// for api to parse requests with json in the body
app.use(express.json())

//connect to SQLite database(creates new file if it doesn't exist)
const db = new sqlite3.Database('./database.db', (err) => {
    if(err) console.error(err.message);
    console.log('Connected to SQLite database.')
});

//Create todos table if it does not exist
db.run(`
    CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    completed INTEGER DEFAULT 0
)
    `)


// let todos = []
// let lastId = 0



app.get('/', (req, res) => {
  res.send('Welcome to my Todos API version 1.0.0!')
})

//get all todos
app.get('/todos', (req, res ) => {
    //res.json(todos) 
    /// it was for arrays
    db.all('SELECT * FROM todos', [], (err, rows) => {
        if (err) return res.status(500).json({error: err.message})
            res.json(
                rows.map(todo => {
                return {
                    ...todo,
                    completed: todo.completed === 1
                }
            })
        )
    })
})

//create todo
app.post('/todos', (req, res) => {
//     // increment id
//     lastId += 1

//     // initialise todo object
//     let todo = {
//         id: lastId,
//         title: req.body.title,
//         description: req.body.description,
//         completed: req.body.completed
//     }

//     // add it to array
// todos.push(todo)

// // return response
// res.send(todo)

const {title, description, completed} = req.body;

if (!title) return res.status(400).json({error: 'Title is required'});

db.run('INSERT INTO todos (title, description, completed) VALUES (?, ?, ?)', [title, description, completed], function (err){
    if (err) return res.status(500).json({error: error.message})
        res.status(201).json({ id: this.lastID, title, description, completed })
});

})

// Update a todo
app.put('/todos/:id', (req, res) => {
  const { id } = req.params;
  const { title, description, completed } = req.body;

  db.run(
    'UPDATE todos SET title = ?, description = ?, completed = ? WHERE id = ?',
    [title, description, completed ? 1 : 0, id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0)
        return res.status(404).json({ error: 'Todo not found' });
      res.json({ id: parseInt(id), title, description, completed });
    }
  );
});


// Delete a todo
app.delete('/todos/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM todos WHERE id = ?', id, function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0)
      return res.status(404).json({ error: 'Todo not found' });
    res.json({ message: 'Todo deleted successfully' });
  });
});

// app.patch('/todos/:id', (req, res) => {
//     // get the todo/index of the todo with the id in question.
//     let index = -1
//     let id = req.params.id
//     for (let i = 0; i < todos.length; i++){
//         if (todos[i].id == id){
//             index = i
//             break 
//         }
//     }

//     // send error if it doesn't exist
// if (index === -1){
//     res.sendStatus(404) 
// } else{
//      //update the todo with new info
//     let todo = todos[index]
//     todo.title = req.body.title
//     todo.description = req.body.description
//     todo.completed = req.body.completed

//     todo[index]

//      // send back the updated todo
//     res.send(todo)
// }
   
   
// })

// app.delete('/todos/:id', (req, res) => {
//     // get the todo/index of the todo with the id in question.
//     let index = -1
//     let id = req.params.id
//     for (let i = 0; i < todos.length; i++){
//         if (todos[i].id == id){
//             index = i
//             break 
//         }
//     }

//     // send error if it doesn't exist
// if (index === -1){
//     res.sendStatus(404)
// } else{
//      //update the todo with new info
//     let todo = todos[index]

//     // if you want to remove at and number of elements:
//    // todos.splice(index, 1)

//     let temporaryTodos = []
//     for (let i = 0; i < todos.length; i ++){
//         if (i != index){
//             temporaryTodos.push(todos[i])
//         }
//     }
//     todos = temporaryTodos
//      // send back the updated todo
//     res.json(todo)
// }
   
// })

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
