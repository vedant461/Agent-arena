import socketio
import asyncio

sio = socketio.AsyncClient()

async def reset():
    await sio.connect('http://localhost:8000', socketio_path='/socket.io/')
    print("Connected.")
    await sio.emit('reset_arena')
    print("Sent reset_arena")
    await asyncio.sleep(1)
    await sio.disconnect()
    print("Done")

if __name__ == '__main__':
    asyncio.run(reset())
