/**
 * Socket.io Real-Time In-App Chat Handler
 * Handles live therapist-client communication, typing indicators, and read receipts
 */
function initChatSocket(io) {
  const chatNamespace = io.of('/chat');

  chatNamespace.on('connection', (socket) => {
    console.log(`[Socket.io] New client connected to chat: ${socket.id}`);

    // Join room identified by conversation / room ID (e.g. therapistId_clientId)
    socket.on('join_room', ({ roomId, userRole, userName }) => {
      socket.join(roomId);
      console.log(`[Socket.io] User ${userName} (${userRole}) joined room: ${roomId}`);

      socket.to(roomId).emit('user_status', {
        status: 'online',
        userRole,
        userName,
        timestamp: new Date().toISOString(),
      });
    });

    // Handle incoming chat message
    socket.on('send_message', (messageData) => {
      const { roomId, senderRole, senderName, content, attachments = [] } = messageData;

      const payload = {
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        roomId,
        senderRole, // 'therapist' | 'client'
        senderName,
        content,
        attachments,
        timestamp: new Date().toISOString(),
        status: 'delivered', // 'sent' -> 'delivered' -> 'read'
      };

      // Broadcast message to everyone in the room including sender
      chatNamespace.to(roomId).emit('new_message', payload);
      console.log(`[Socket.io] Message delivered to room ${roomId} from ${senderRole}`);
    });

    // Typing indicators
    socket.on('typing_start', ({ roomId, userRole, userName }) => {
      socket.to(roomId).emit('user_typing', {
        userRole,
        userName,
        isTyping: true,
      });
    });

    socket.on('typing_stop', ({ roomId, userRole }) => {
      socket.to(roomId).emit('user_typing', {
        userRole,
        isTyping: false,
      });
    });

    // Read receipts
    socket.on('mark_read', ({ roomId, messageIds, readerRole }) => {
      socket.to(roomId).emit('messages_read', {
        messageIds,
        readerRole,
        readAt: new Date().toISOString(),
      });
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.io] Client disconnected: ${socket.id}`);
    });
  });
}

module.exports = initChatSocket;
