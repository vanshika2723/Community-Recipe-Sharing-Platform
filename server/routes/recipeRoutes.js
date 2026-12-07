const express = require('express')
const router = express.Router()
const Recipe = require('../models/Recipe')

// GET all recipes
router.get('/', async (req, res) => {
  try {
    const recipes = await Recipe.find().sort({ createdAt: -1 })
    res.status(200).json(recipes)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// GET single recipe
router.get('/:id', async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id)

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' })
    }

    res.json(recipe)
  } catch (error) {
    res.status(400).json({ message: 'Invalid recipe ID' })
  }
})

// CREATE recipe
router.post('/', async (req, res) => {
  try {
    const recipe = await Recipe.create(req.body)
    res.status(201).json(recipe)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})

// DELETE recipe
router.delete('/:id', async (req, res) => {
  try {
    const recipe = await Recipe.findByIdAndDelete(req.params.id)

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' })
    }

    res.json({ message: 'Recipe deleted successfully' })
  } catch (error) {
    res.status(400).json({ message: 'Invalid recipe ID' })
  }
})
// LIKE / UNLIKE recipe
router.patch('/:id/like', async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id)

    if (!recipe) {
      return res.status(404).json({ message: 'Recipe not found' })
    }

    recipe.likes += 1
    await recipe.save()

    res.status(200).json(recipe)
  } catch (error) {
    res.status(400).json({ message: error.message })
  }
})
// ADD COMMENT TO RECIPE
router.post('/:id/comments', async (req, res) => {
  try {
    const { name, text } = req.body

    if (!name?.trim() || !text?.trim()) {
      return res.status(400).json({
        message: 'Name and comment are required'
      })
    }

    const recipe = await Recipe.findById(req.params.id)

    if (!recipe) {
      return res.status(404).json({
        message: 'Recipe not found'
      })
    }

    recipe.comments.push({
      name: name.trim(),
      text: text.trim()
    })

    await recipe.save()

    res.status(201).json(recipe)
  } catch (error) {
    res.status(400).json({
      message: error.message
    })
  }
})

// GET RECIPE COMMENTS
router.get('/:id/comments', async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id)

    if (!recipe) {
      return res.status(404).json({
        message: 'Recipe not found'
      })
    }

    res.json(recipe.comments)
  } catch (error) {
    res.status(400).json({
      message: error.message
    })
  }
})
// UPDATE RECIPE
router.put('/:id', async (req, res) => {
  try {
    const updatedRecipe = await Recipe.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    )

    if (!updatedRecipe) {
      return res.status(404).json({
        message: 'Recipe not found'
      })
    }

    res.status(200).json(updatedRecipe)
  } catch (error) {
    res.status(400).json({
      message: error.message
    })
  }
})
module.exports = router