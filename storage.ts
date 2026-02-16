import { db } from "./db";
import {
  categories,
  menuItems,
  orders,
  orderItems,
  messages,
  type MenuItem,
  type Category,
  type InsertOrder,
  type Order,
  type OrderItem,
  type Message,
  type CreateOrderRequest
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getCategories(): Promise<Category[]>;
  getMenuItems(categoryId?: number): Promise<MenuItem[]>;
  getMenuItem(id: number): Promise<MenuItem | undefined>;
  createOrder(order: CreateOrderRequest): Promise<Order>;
  createMessage(message: Message): Promise<Message>;
  seedMenu(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories);
  }

  async getMenuItems(categoryId?: number): Promise<MenuItem[]> {
    if (categoryId) {
      return await db.select().from(menuItems).where(eq(menuItems.categoryId, categoryId));
    }
    return await db.select().from(menuItems);
  }

  async getMenuItem(id: number): Promise<MenuItem | undefined> {
    const [item] = await db.select().from(menuItems).where(eq(menuItems.id, id));
    return item;
  }

  async createOrder(orderRequest: CreateOrderRequest): Promise<Order> {
    let calculatedTotal = 0;
    const itemsWithPrice = [];

    for (const item of orderRequest.items) {
      const menuItem = await this.getMenuItem(item.menuItemId);
      if (!menuItem) throw new Error(`Menu item ${item.menuItemId} not found`);
      const priceAtTime = menuItem.price;
      calculatedTotal += priceAtTime * item.quantity;
      itemsWithPrice.push({ ...item, priceAtTime });
    }

    const [newOrder] = await db.insert(orders).values({
      customerName: orderRequest.customerName,
      customerPhone: orderRequest.customerPhone,
      customerAddress: orderRequest.customerAddress,
      totalAmount: calculatedTotal,
      status: "pending"
    }).returning();

    for (const item of itemsWithPrice) {
      await db.insert(orderItems).values({
        orderId: newOrder.id,
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        priceAtTime: item.priceAtTime,
      });
    }

    return newOrder;
  }

  async createMessage(message: Message): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }

  async seedMenu(): Promise<void> {
    await db.delete(orderItems);
    await db.delete(menuItems);
    await db.delete(categories);

    const [pizzaCat] = await db.insert(categories).values({ name: "Pizza", slug: "pizza" }).returning();
    const [monerMotoCat] = await db.insert(categories).values({ name: "Moner Moto Pizza", slug: "moner-moto" }).returning();
    const [comboCat] = await db.insert(categories).values({ name: "Combo & Platter", slug: "combo" }).returning();
    const [burgerCat] = await db.insert(categories).values({ name: "Burger", slug: "burger" }).returning();
    const [snacksCat] = await db.insert(categories).values({ name: "Snacks", slug: "snacks" }).returning();
    const [setMenuCat] = await db.insert(categories).values({ name: "Set Menu", slug: "set-menu" }).returning();
    const [kokenCat] = await db.insert(categories).values({ name: "Koken", slug: "koken" }).returning();
    const [coffeeCat] = await db.insert(categories).values({ name: "Coffee", slug: "coffee" }).returning();
    const [loveSpecialCat] = await db.insert(categories).values({ name: "Love Specials", slug: "love-specials" }).returning();

    // 1. Pizza items
    await db.insert(menuItems).values([
      { categoryId: pizzaCat.id, name: "BBQ Meat Machine Pizza", price: 335, description: "Topped with beef & chicken both with freshly cut vegetables, cheese & in a BBQ sauce.", imageUrl: "/images/bbq-meat-machine.png" },
      { categoryId: pizzaCat.id, name: "Meat Masala Pizza", price: 335, description: "Lots of meat, Spice.", imageUrl: "/images/meat-masala.png" },
      { categoryId: pizzaCat.id, name: "Kebab Cocktail Pizza", price: 345, description: "5 types of chicken, Kebab spice.", imageUrl: "/images/kebab-cocktail.png" },
      { categoryId: pizzaCat.id, name: "The Everything Chicken Pizza", price: 495, description: "For The 1st timer, Pick and get addicted.", imageUrl: "/images/everything-chicken.png" },
      { categoryId: pizzaCat.id, name: "Meaty Onion Pizza", price: 305, description: "Onion, Meat, Sausage, Spice", imageUrl: "/images/meaty-onion.png" },
      { categoryId: pizzaCat.id, name: "Cheddar Cream Pizza", price: 325, description: "Salty, Cheese, Chicken, Cult favourite.", imageUrl: "/images/cheddar-cream.png" },
      { categoryId: pizzaCat.id, name: "Tender Beef Pizza", price: 325, description: "Mashed beef, Pepperoni,(Too Juicy).", imageUrl: "/images/tender-beef.png" },
      { categoryId: pizzaCat.id, name: "Sausage Carnival Pizza", price: 335, description: "Big Big Sausage, Mushroom, Spice.", imageUrl: "/images/sausage-carnival.png" },
      { categoryId: pizzaCat.id, name: "Four Flavors Pizza", price: 345, description: "Name says it all.", imageUrl: "/images/four-flavors.png" },
      { categoryId: pizzaCat.id, name: "Mac & Cheese Pizza", price: 335, description: "Pasta, Mixed Cheese, Corn, Sausage, Chicken.", imageUrl: "/images/mac-and-cheese.png" },
      { categoryId: pizzaCat.id, name: "The Everything Beef Pizza", price: 495, description: "For The 1st timer, Pick and get addicted.", imageUrl: "/images/everything-beef.png" },
      { categoryId: pizzaCat.id, name: "Royal Silk", price: 349, description: "Tangy flavor & the pizza's base sauce will give an absolute kick.", imageUrl: "/images/royal-silk.png" },
    ]);

    // 2. Moner Moto Pizza
    await db.insert(menuItems).values([
      { categoryId: monerMotoCat.id, name: "Moner Moto Pizza - Small", price: 365, description: "Take any four pizza flavor of your choice", imageUrl: "/images/moner-moto.png" },
      { categoryId: monerMotoCat.id, name: "Moner Moto Pizza - Medium", price: 515, description: "Take any four pizza flavor of your choice", imageUrl: "/images/moner-moto.png" },
      { categoryId: monerMotoCat.id, name: "Moner Moto Pizza - Large", price: 715, description: "Take any four pizza flavor of your choice", imageUrl: "/images/moner-moto.png" },
    ]);

    // 3. Combos
    await db.insert(menuItems).values([
      { categoryId: comboCat.id, name: "Couple Combo", price: 549, description: "1:2 - Consists of personal pizza, sautéed mushroom, bbq sausage, & ...", imageUrl: "/images/couple-combo.png" },
      { categoryId: comboCat.id, name: "Combo", price: 1099, description: "1:4 - Consists of 9\" meaty onion pizza, fried rice & chicken chili onion & 8 pc...", imageUrl: "/images/combo-1-4.png" },
      { categoryId: comboCat.id, name: "Premium Platter - 1", price: 749, description: "1:2 - Consists of 2 pcs saucy chicken chaap, aromatic rice, chicken chili...", imageUrl: "/images/premium-platter-1.png" },
      { categoryId: comboCat.id, name: "Premium Platter - 2", price: 375, description: "1:1 - Consists of 1 pc saucy chicken chaap, aromatic rice, chicken chili...", imageUrl: "/images/premium-platter-2.png" },
    ]);

    // 4. Burgers
    await db.insert(menuItems).values([
      { categoryId: burgerCat.id, name: "Chicken Cheese Volcano", price: 339, description: "1 pc - Juicy chicken patty sandwiched inside soft buns with an explosion of...", imageUrl: "/images/chicken-volcano.png" },
      { categoryId: burgerCat.id, name: "Beef Cheese Volcano", price: 379, description: "1 pc - Meaty beef patty sandwiched inside soft buns with an explosion of...", imageUrl: "/images/beef-volcano.png" },
      { categoryId: burgerCat.id, name: "Chicken Tongue Slayer", price: 229, description: "1 pc - Cheesy burger loaded with tender chicken and 25% naga sauce,...", imageUrl: "/images/chicken-tongue-slayer.png" },
      { categoryId: burgerCat.id, name: "Beef Tongue Slayer", price: 269, description: "1 pc - Meaty beef patty sandwiched inside soft buns with an explosion of...", imageUrl: "/images/beef-tongue-slayer.png" },
      { categoryId: burgerCat.id, name: "BBQ Chicken Burger", price: 249, description: "1 pc - Juicy chicken patty with BBQ sauce.", imageUrl: "/images/bbq-chicken-burger.png" },
      { categoryId: burgerCat.id, name: "BBQ Beef Burger", price: 289, description: "1 pc - Meaty beef patty with BBQ sauce.", imageUrl: "/images/bbq-beef-burger.png" },
      { categoryId: burgerCat.id, name: "Beef Juicy Bomb Burger", price: 349, description: "1 pc - Meaty beef patty with extra cheese and sauce.", imageUrl: "/images/beef-juicy-bomb.png" },
      { categoryId: burgerCat.id, name: "Chicken Juicy Bomb Burger", price: 319, description: "1 pc - Juicy chicken patty with extra cheese and sauce.", imageUrl: "/images/chicken-juicy-bomb.png" },
    ]);

    // 5. Snacks
    await db.insert(menuItems).values([
      { categoryId: snacksCat.id, name: "American Fries", price: 199, description: "Large - Slender baton-cut potatoes fried to crispy perfection", imageUrl: "/images/american-fries.png" },
      { categoryId: snacksCat.id, name: "Chicken Lollipop", price: 249, description: "1:1 - Chicken marinated with spices & then batter fried until crisp", imageUrl: "/images/chicken-lollipop.png" },
    ]);

    // 6. Set Menu
    await db.insert(menuItems).values([
      { categoryId: setMenuCat.id, name: "Set Menu - 1", price: 199, description: "1:1 - Consists of mild spicy rice, red chili chicken, 1 pc chicken sheek ke-...", imageUrl: "/images/set-menu-1.png" },
      { categoryId: setMenuCat.id, name: "Set Menu - 2", price: 279, description: "1:1 - Consists of mildly spiced rice, 1 pc creamed chicken steak, red chili...", imageUrl: "/images/set-menu-2.png" },
      { categoryId: setMenuCat.id, name: "Set Menu - 3", price: 349, description: "1:1 - Consists of mild spicy rice, turkish steak, chicken shish kebab, red chili...", imageUrl: "/images/set-menu-3.png" },
      { categoryId: setMenuCat.id, name: "Fat Boy", price: 319, description: "1:1 - Consists of fried rice, 3 pcs chicken lollipop, Chinese vegetable,...", imageUrl: "/images/fat-boy.png" },
    ]);

    // 7. Koken (Beverages)
    await db.insert(menuItems).values([
      { categoryId: kokenCat.id, name: "Vanilla Silk", price: 299, description: "1:1 - Thick & creamy delicious drink with vanilla extracts", imageUrl: "/images/vanilla-silk.png" },
      { categoryId: kokenCat.id, name: "Killer KitKat", price: 349, description: "1:1 - To make kitkat milkshake, combine the kit kat fingers, vanilla ice...", imageUrl: "/images/killer-kitkat.png" },
      { categoryId: kokenCat.id, name: "Velvet Strawberry", price: 299, description: "1:1 - Thick & creamy drink infused with strawberry flavor", imageUrl: "/images/velvet-strawberry.png" },
      { categoryId: kokenCat.id, name: "Chocolate Fantasy", price: 299, description: "1:1 - Thick, creamy & everything that you would hope a milkshake would...", imageUrl: "/images/chocolate-fantasy.png" },
      { categoryId: kokenCat.id, name: "Oreo Orchestra", price: 349, description: "1:1 - Chilled drink with yummy oreo flavor", imageUrl: "/images/oreo-orchestra.png" },
      { categoryId: kokenCat.id, name: "Iced Lemon Tea", price: 249, description: "1:1 - A refreshing drink to boost up your energy", imageUrl: "/images/iced-lemon-tea.png" },
      { categoryId: kokenCat.id, name: "Blue Ocean", price: 249, description: "1:1 - A refreshing drink to brighten up your mood", imageUrl: "/images/blue-ocean.png" },
      { categoryId: kokenCat.id, name: "Orange Mojito", price: 249, description: "1:1 - A refreshing drink to start your day", imageUrl: "/images/orange-mojito.png" },
      { categoryId: kokenCat.id, name: "Cappuccino", price: 249, description: "1:1 - Sweet & creamy coffee with a strong coffee aroma we all love", imageUrl: "/images/cappuccino.png" },
      { categoryId: kokenCat.id, name: "Americano", price: 199, description: "1:1 - Prepared with coffee extract & hot water", imageUrl: "/images/americano.png" },
      { categoryId: kokenCat.id, name: "Espresso", price: 149, description: "1:1 - A hot shot of espresso, sugar, hot water & creamy milk", imageUrl: "/images/espresso.png" },
      { categoryId: kokenCat.id, name: "Hot Chocolate", price: 299, description: "1:1 - Prepared with steamed milk & chocolate sauce", imageUrl: "/images/hot-chocolate.png" },
    ]);
  }
}

export const storage = new DatabaseStorage();
