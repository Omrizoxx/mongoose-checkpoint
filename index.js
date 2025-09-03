const mongoose = require('mongoose');
require('dotenv').config();

const { MONGO_URI } = process.env;

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

mongoose.connection.on('connected', () => {
    console.log('✓ Mongoose connected')
});
mongoose.connection.on('error', (err) => {
    console.error('✗ Mongoose error:', err)
    process.exit(1); // Exit on connection error
});

// Define schema
const personSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    age: { type: Number, min: 0 },
    favoriteFoods: { type: [String], default: [] },
});

const Person = mongoose.model('Person', personSchema);

// 1) Create and Save a Person
async function createAndSavePerson() {
    try {
        const person = new Person({
        name: 'John Doe',
        age: 28,
        favoriteFoods: ['pizza', 'burrito'],
        });
        const saved = await person.save();
        return saved;
    } catch (err) {
        throw err;
    }
}

// 2) Create Many People
async function createManyPeople(arrayOfPeople) {
    return await Person.create(arrayOfPeople);
}

// 3) Find People by Name
async function findPeopleByName(personName) {
    return await Person.find({ name: personName });
}

// 4) Find One by Food
async function findOneByFood(food) {
    return await Person.findOne({ favoriteFoods: food });
}

// 5) Find by ID
async function findPersonById(personId) {
    return await Person.findById(personId);
}

// 6) Classic Update: Find, Edit, Save
async function findEditThenSave(personId) {
    const person = await Person.findById(personId);
    if (!person) throw new Error('Person not found');
    person.favoriteFoods.push('hamburger');
    return await person.save();
}

// 7) New-style Update: findOneAndUpdate
async function findAndUpdate(personName) {
    return await Person.findOneAndUpdate(
        { name: personName },
        { age: 20 },
        { new: true } // return updated doc
    );
}

// 8) Delete One by ID
async function removeById(personId) {
    return await Person.findByIdAndRemove(personId);
}

// 9) Delete Many (name = Mary)
async function removeManyPeople() {
    return await Person.deleteMany({ name: 'Mary' }); // modern alternative
}

// 10) Chain Query Helpers
async function queryChain() {
    return await Person.find({ favoriteFoods: 'burrito' })
        .sort('name')
        .limit(2)
        .select('-age');
}

// Example usage (manual testing)
async function main() {
    try {
        const created = await createAndSavePerson();
        console.log('Created person:', created);

        const many = await createManyPeople([
        { name: 'Mary', age: 25, favoriteFoods: ['salad'] },
        { name: 'Mary', age: 30, favoriteFoods: ['pasta'] },
        { name: 'Kip', age: 40, favoriteFoods: ['ugali', 'burrito'] },
        ]);
        console.log('Many people created:', many.length);

        const burritoFans = await queryChain();
        console.log('Burrito lovers:', burritoFans);

        mongoose.connection.close();
    } catch (err) {
        console.error('Error:', err);
        mongoose.connection.close();
    }
}

// Run if executed directly
if (require.main === module) main();

module.exports = {
    Person,
    createAndSavePerson,
    createManyPeople,
    findPeopleByName,
    findOneByFood,
    findPersonById,
    findEditThenSave,
    findAndUpdate,
    removeById,
    removeManyPeople,
    queryChain,
};
