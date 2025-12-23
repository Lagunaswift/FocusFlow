
export interface Room {
  id: string;
  name: string;
  imagePath: string;
}

export const rooms: Room[] = [
  {
    id: 'Room1',
    name: 'Cozy Living Room',
    imagePath: '/rooms/Room1.png',
  },
  {
    id: 'Room2',
    name: 'Magic Library',
    imagePath: '/rooms/Room2.png',
  },
    {
    id: 'Room3',
    name: 'Serene Garden',
    imagePath: '/rooms/Room3.png',
  },
];

export const getRoomById = (id: string): Room | undefined => {
    return rooms.find(room => room.id === id);
}
