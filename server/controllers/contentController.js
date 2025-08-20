import asyncHandler from 'express-async-handler';
import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';

// @desc    Get all blogs
// @route   GET /api/content/blogs
// @access  Public
const getBlogs = asyncHandler(async (req, res) => {
  const { category, tag, status, page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;
  
  // Build query
  const query = { isPublic: true };
  
  // Add status filter for admin users
  if (req.user && (req.user.userType === 'admin' || req.user.userType === 'superadmin')) {
    if (status) {
      query.status = status;
    }
  } else {
    // Non-admin users can only see published content
    query.status = 'published';
  }
  
  if (category) {
    query.category = category;
  }
  
  if (tag) {
    query.tags = { $in: [tag] };
  }
  
  // Execute query with pagination
  const blogs = await Blog.find(query)
    .populate('author', 'name profileImage')
    .sort({ createdAt: -1 })
    .limit(Number(limit))
    .skip(skip);
  
  // Get total count for pagination
  const total = await Blog.countDocuments(query);
  
  res.json({
    blogs,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      limit: Number(limit)
    }
  });
});

// @desc    Get blog by ID or slug
// @route   GET /api/content/blogs/:idOrSlug
// @access  Public
const getBlogByIdOrSlug = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  
  // Try to find by ID first
  let blog;
  if (idOrSlug.match(/^[0-9a-fA-F]{24}$/)) {
    blog = await Blog.findById(idOrSlug).populate('author', 'name profileImage');
  }
  
  // If not found by ID, try by slug
  if (!blog) {
    blog = await Blog.findOne({ slug: idOrSlug }).populate('author', 'name profileImage');
  }
  
  if (blog) {
    // Check if user has access to this blog
    const isAdmin = req.user && (req.user.userType === 'admin' || req.user.userType === 'superadmin');
    const isAuthor = req.user && blog.author._id.toString() === req.user._id.toString();
    
    if (blog.status !== 'published' && !isAdmin && !isAuthor) {
      res.status(403);
      throw new Error('Not authorized to access this blog');
    }
    
    // Increment view count
    blog.viewCount += 1;
    await blog.save();
    
    // Get related blogs in the same category
    const relatedBlogs = await Blog.find({
      category: blog.category,
      _id: { $ne: blog._id },
      status: 'published',
      isPublic: true
    })
    .select('title slug excerpt featuredImage createdAt')
    .limit(3);
    
    res.json({ blog, relatedBlogs });
  } else {
    res.status(404);
    throw new Error('Blog not found');
  }
});

// @desc    Create a blog
// @route   POST /api/content/blogs
// @access  Private/Admin
const createBlog = asyncHandler(async (req, res) => {
  const { title, content, excerpt, category, tags, featuredImage, status } = req.body;
  
  // Validate required fields
  if (!title || !content || !excerpt || !category) {
    res.status(400);
    throw new Error('Please provide title, content, excerpt, and category');
  }
  
  // Create blog
  const blog = await Blog.create({
    title,
    content,
    excerpt,
    category,
    tags: tags || [],
    featuredImage: featuredImage || '',
    status: status || 'draft',
    author: req.user._id,
    isPublic: true
  });
  
  res.status(201).json(blog);
});

// @desc    Update a blog
// @route   PUT /api/content/blogs/:id
// @access  Private/Admin
const updateBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  
  if (blog) {
    // Check if user is author or admin
    const isAdmin = req.user.userType === 'admin' || req.user.userType === 'superadmin';
    const isAuthor = blog.author.toString() === req.user._id.toString();
    
    if (!isAdmin && !isAuthor) {
      res.status(403);
      throw new Error('Not authorized to update this blog');
    }
    
    // Update fields
    blog.title = req.body.title || blog.title;
    blog.content = req.body.content || blog.content;
    blog.excerpt = req.body.excerpt || blog.excerpt;
    blog.category = req.body.category || blog.category;
    blog.featuredImage = req.body.featuredImage || blog.featuredImage;
    
    if (req.body.tags) {
      blog.tags = req.body.tags;
    }
    
    if (req.body.status) {
      blog.status = req.body.status;
    }
    
    if (req.body.isPublic !== undefined) {
      blog.isPublic = req.body.isPublic;
    }
    
    const updatedBlog = await blog.save();
    
    res.json(updatedBlog);
  } else {
    res.status(404);
    throw new Error('Blog not found');
  }
});

// @desc    Delete a blog
// @route   DELETE /api/content/blogs/:id
// @access  Private/Admin
const deleteBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findById(req.params.id);
  
  if (blog) {
    // Check if user is author or admin
    const isAdmin = req.user.userType === 'admin' || req.user.userType === 'superadmin';
    const isAuthor = blog.author.toString() === req.user._id.toString();
    
    if (!isAdmin && !isAuthor) {
      res.status(403);
      throw new Error('Not authorized to delete this blog');
    }
    
    // Delete blog and its comments
    await Comment.deleteMany({ contentId: blog._id, contentModel: 'Blog' });
    await Blog.deleteOne({ _id: blog._id });
    
    res.json({ message: 'Blog removed' });
  } else {
    res.status(404);
    throw new Error('Blog not found');
  }
});

// @desc    Get blog categories
// @route   GET /api/content/blogs/categories
// @access  Public
const getBlogCategories = asyncHandler(async (req, res) => {
  const categories = await Blog.distinct('category', { status: 'published', isPublic: true });
  res.json(categories);
});

// @desc    Get comments for a content
// @route   GET /api/content/:type/:id/comments
// @access  Public
const getComments = asyncHandler(async (req, res) => {
  const { type, id } = req.params;
  const { page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;
  
  // Validate content type
  if (type !== 'blog' && type !== 'product') {
    res.status(400);
    throw new Error('Invalid content type');
  }
  
  // Map content type to model name
  const contentModel = type === 'blog' ? 'Blog' : 'Product';
  
  // Get comments
  const comments = await Comment.find({
    contentId: id,
    contentModel,
    status: 'approved',
    parentComment: null // Only get top-level comments
  })
    .populate('author', 'name profileImage')
    .sort({ createdAt: -1 })
    .limit(Number(limit))
    .skip(skip);
  
  // Get replies for each comment
  const commentsWithReplies = await Promise.all(
    comments.map(async (comment) => {
      const replies = await Comment.find({
        parentComment: comment._id,
        status: 'approved'
      }).populate('author', 'name profileImage').sort({ createdAt: 1 });
      
      return {
        ...comment.toObject(),
        replies
      };
    })
  );
  
  // Get total count for pagination
  const total = await Comment.countDocuments({
    contentId: id,
    contentModel,
    status: 'approved',
    parentComment: null
  });
  
  res.json({
    comments: commentsWithReplies,
    pagination: {
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      limit: Number(limit)
    }
  });
});

// @desc    Add a comment
// @route   POST /api/content/:type/:id/comments
// @access  Private
const addComment = asyncHandler(async (req, res) => {
  const { type, id } = req.params;
  const { content, parentCommentId } = req.body;
  
  // Validate content type
  if (type !== 'blog' && type !== 'product') {
    res.status(400);
    throw new Error('Invalid content type');
  }
  
  // Validate required fields
  if (!content) {
    res.status(400);
    throw new Error('Please provide comment content');
  }
  
  // Map content type to model name
  const contentModel = type === 'blog' ? 'Blog' : 'Product';
  
  // Create comment
  const comment = await Comment.create({
    content,
    author: req.user._id,
    contentType: type,
    contentId: id,
    contentModel,
    parentComment: parentCommentId || null,
    status: 'approved' // Auto-approve for now
  });
  
  // Populate author details
  await comment.populate('author', 'name profileImage');
  
  // Notify content owner via WebSocket if available
  const websocketServer = req.app.get('websocketServer');
  if (websocketServer) {
    // Get content owner
    let contentOwnerId;
    
    if (contentModel === 'Blog') {
      const blog = await Blog.findById(id);
      if (blog) {
        contentOwnerId = blog.author;
      }
    } else if (contentModel === 'Product') {
      // For products, notify all admins
      websocketServer.broadcastToAdmins('new_comment', {
        commentId: comment._id,
        contentType: type,
        contentId: id,
        authorName: req.user.name,
        content: content.substring(0, 100) + (content.length > 100 ? '...' : '')
      });
    }
    
    // Notify content owner if not the same as comment author
    if (contentOwnerId && contentOwnerId.toString() !== req.user._id.toString()) {
      websocketServer.sendToUser(contentOwnerId, 'new_comment', {
        commentId: comment._id,
        contentType: type,
        contentId: id,
        authorName: req.user.name,
        content: content.substring(0, 100) + (content.length > 100 ? '...' : '')
      });
    }
    
    // If this is a reply, notify the parent comment author
    if (parentCommentId) {
      const parentComment = await Comment.findById(parentCommentId);
      if (parentComment && parentComment.author.toString() !== req.user._id.toString()) {
        websocketServer.sendToUser(parentComment.author, 'comment_reply', {
          commentId: comment._id,
          contentType: type,
          contentId: id,
          authorName: req.user.name,
          content: content.substring(0, 100) + (content.length > 100 ? '...' : '')
        });
      }
    }
  }
  
  res.status(201).json(comment);
});

// @desc    Delete a comment
// @route   DELETE /api/content/comments/:id
// @access  Private
const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.id);
  
  if (comment) {
    // Check if user is comment author or admin
    const isAdmin = req.user.userType === 'admin' || req.user.userType === 'superadmin';
    const isAuthor = comment.author.toString() === req.user._id.toString();
    
    if (!isAdmin && !isAuthor) {
      res.status(403);
      throw new Error('Not authorized to delete this comment');
    }
    
    // Delete comment and its replies
    await Comment.deleteMany({ $or: [{ _id: comment._id }, { parentComment: comment._id }] });
    
    res.json({ message: 'Comment removed' });
  } else {
    res.status(404);
    throw new Error('Comment not found');
  }
});

export {
  getBlogs,
  getBlogByIdOrSlug,
  createBlog,
  updateBlog,
  deleteBlog,
  getBlogCategories,
  getComments,
  addComment,
  deleteComment
};