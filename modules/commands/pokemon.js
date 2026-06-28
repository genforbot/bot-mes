module.exports.config = {
  name: "pokemon",
  version: "1.0.0",
  hasPermssion: 0,
  credits: "Lunar",
  description: "Săn Pokemon - Huấn luyện - Đấu trường",
  commandCategory: "Game",
  usages: "/pokemon [help|info|san|ball|thu|dau|tienhoa]",
  cooldowns: 5
};

const pokemonDB = {
  common: [
    { name: "Pikachu", type: "Điện", hp: 35, atk: 55, evolveAt: 20, evolveTo: "Raichu" },
    { name: "Charmander", type: "Lửa", hp: 39, atk: 52, evolveAt: 16, evolveTo: "Charmeleon" },
    { name: "Squirtle", type: "Nước", hp: 44, atk: 48, evolveAt: 16, evolveTo: "Wartortle" },
    { name: "Bulbasaur", type: "Cỏ", hp: 45, atk: 49, evolveAt: 16, evolveTo: "Ivysaur" },
    { name: "Eevee", type: "Thường", hp: 55, atk: 55, evolveAt: 25, evolveTo: "Vaporeon/Flareon/Jolteon" }
  ],
  rare: [
    { name: "Dragonite", type: "Rồng", hp: 91, atk: 134, catchRate: 0.1 },
    { name: "Mewtwo", type: "Psychic", hp: 106, atk: 110, catchRate: 0.01 },
    { name: "Articuno", type: "Băng", hp: 90, atk: 85, catchRate: 0.05 }
  ]
};

const playerPokemon = new Map();

module.exports.run = async ({ event, api, Currencies, args }) => {
  const { threadID, messageID, senderID } = event;
  const action = args[0]?.toLowerCase() || "help";

  if (!playerPokemon.has(senderID)) {
    playerPokemon.set(senderID, {
      pokemons: [],
      pokeballs: 10,
      greatballs: 5,
      ultraballs: 2,
      level: 1,
      badges: [],
      wins: 0
    });
  }

  const player = playerPokemon.get(senderID);

  switch(action) {
    case "help":
      return api.sendMessage(
        "🐉 POKEMON ADVENTURE 🐉\n\n" +
        "📌 LỆNH:\n" +
        "› /pokemon info - Xem thông tin\n" +
        "› /pokemon san - Đi săn Pokemon\n" +
        "› /pokemon ball [số lượng] - Mua pokeball\n" +
        "› /pokemon thu [tên] - Thả pokemon\n" +
        "› /pokemon dau - Đấu với pokemon hoang dã\n" +
        "› /pokemon tienhoa [tên] - Tiến hóa",
        threadID, messageID
      );

    case "san":
      const isRare = Math.random() < 0.2;
      const pool = isRare ? pokemonDB.rare : pokemonDB.common;
      const wildPokemon = pool[Math.floor(Math.random() * pool.length)];

      if (player.pokeballs < 1) {
        return api.sendMessage("❌ Hết pokeball! Mua thêm: /pokemon ball", threadID, messageID);
      }

      player.pokeballs--;

      const catchRate = isRare ? wildPokemon.catchRate || 0.3 : 0.7;
      const caught = Math.random() < catchRate;

      if (caught) {
        const newPokemon = { 
          ...wildPokemon, 
          level: Math.floor(Math.random() * 10) + 1,
          exp: 0,
          id: Date.now()
        };
        player.pokemons.push(newPokemon);

        return api.sendMessage(
          `✨ BẮT THÀNH CÔNG!\n\n` +
          `Tên: ${newPokemon.name}\n` +
          `Loại: ${newPokemon.type}\n` +
          `HP: ${newPokemon.hp}\n` +
          `ATK: ${newPokemon.atk}\n` +
          `Level: ${newPokemon.level}`,
          threadID, messageID
        );
      } else {
        return api.sendMessage(
          `😢 ${wildPokemon.name} đã trốn thoát!\n` +
          `Pokeball còn: ${player.pokeballs}`,
          threadID, messageID
        );
      }

    case "dau":
      if (player.pokemons.length === 0) {
        return api.sendMessage("❌ Không có pokemon để đấu!", threadID, messageID);
      }

      const myPoke = player.pokemons[0];
      const wildPoke = pokemonDB.common[Math.floor(Math.random() * pokemonDB.common.length)];
      wildPoke.level = Math.floor(Math.random() * 10) + 1;

      const myPower = myPoke.atk * myPoke.level;
      const wildPower = wildPoke.atk * wildPoke.level;

      if (myPower > wildPower) {
        myPoke.exp += 50;
        player.wins++;

        if (myPoke.exp >= 100) {
          myPoke.level++;
          myPoke.exp = 0;
          return api.sendMessage(
            `🎉 CHIẾN THẮNG! ${myPoke.name} LÊN LEVEL ${myPoke.level}!`,
            threadID, messageID
          );
        }

        return api.sendMessage(
          `🎉 CHIẾN THẮNG!\n` +
          `${myPoke.name} nhận 50 exp`,
          threadID, messageID
        );
      } else {
        myPoke.exp -= 20;
        return api.sendMessage(
          `😵 THẤT BẠI!\n` +
          `${myPoke.name} mất 20 exp`,
          threadID, messageID
        );
      }

    case "ball":
      const amount = parseInt(args[1]) || 10;
      const cost = amount * 1000;

      const userData = await Currencies.getData(senderID);
      if (userData.money < cost) {
        return api.sendMessage(`❌ Cần ${cost.toLocaleString()}đ`, threadID, messageID);
      }

      await Currencies.decreaseMoney(senderID, cost);
      player.pokeballs += amount;

      return api.sendMessage(
        `✅ Mua thành công ${amount} pokeball\n` +
        `💰 Mất: ${cost.toLocaleString()}đ`,
        threadID, messageID
      );

    case "info":
      let msg = `🐉 HLV ${senderID}\n`;
      msg += `📊 Cấp: ${player.level}\n`;
      msg += `🎯 Thắng: ${player.wins}\n`;
      msg += `⚡ Pokeball: ${player.pokeballs}\n`;
      msg += `📦 Pokemons: ${player.pokemons.length}\n\n`;
      msg += `📋 DANH SÁCH POKEMON:\n`;

      player.pokemons.forEach((p, i) => {
        msg += `${i+1}. ${p.name} (Lv.${p.level}) - ${p.type}\n`;
        msg += `   HP: ${p.hp} | ATK: ${p.atk} | EXP: ${p.exp}\n`;
      });

      return api.sendMessage(msg, threadID, messageID);
  }
};