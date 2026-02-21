const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function seedUser() {
  try {
    // Create a test user with a test Clerk ID
    const testClerkId = "user_test_123456";
    
    const user = await prisma.user.create({
      data: {
        clerkUserId: testClerkId,
        email: "test@example.com",
        name: "Test User",
      },
    });

    console.log("Created user:", user);

    // Create a test account
    const account = await prisma.account.create({
      data: {
        userId: user.id,
        name: "My Checking Account",
        type: "CHECKING",
        balance: 5000,
        isDefault: true,
      },
    });

    console.log("Created account:", account);
    console.log("\nTest Clerk ID:", testClerkId);
    console.log("You need to update Clerk to use this ID or update the .env with a real Clerk user ID");
  } catch (error) {
    console.error("Error seeding:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

seedUser();
