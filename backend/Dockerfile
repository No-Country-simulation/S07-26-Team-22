FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Genera el cliente de Prisma dentro de la imagen
RUN npx prisma generate

EXPOSE 3000

CMD ["npm", "run", "dev"]