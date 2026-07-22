interface CommentAuthor {
  uid: string;
  displayName: string;
  photoURL: string;
}

interface CommentItem {
  _id: string;
  taskId: string;
  author: CommentAuthor;
  content: string;
  createdAt: string;
  updatedAt: string;
}

interface AddCommentPayload {
  taskId: string;
  content: string;
}
