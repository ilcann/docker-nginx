FROM node:latest

RUN npm install -g pnpm

WORKDIR /app

COPY package*.json ./
RUN pnpm install

COPY . .

EXPOSE 4000

CMD ["pnpm", "run", "dev"]