"""Create deterministic, synthetic browser-test data in the disposable DB."""

import os
import sys
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from io import BytesIO
from pathlib import Path

import django
sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'recipes.settings')
django.setup()

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.core.files.base import ContentFile

from cookbook.models import (  # noqa: E402
    Food,
    Household,
    Ingredient,
    InventoryEntry,
    InventoryLocation,
    Keyword,
    MealPlan,
    MealType,
    Recipe,
    RecipeBook,
    RecipeBookEntry,
    ShoppingList,
    ShoppingListEntry,
    Space,
    Step,
    Unit,
    UserSpace,
)
from django_scopes import scopes_disabled  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402


PASSWORD = 'baseline-test-password'
USER_MODEL = get_user_model()


def make_image():
    image = Image.new('RGB', (480, 320), '#c9d7c2')
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 205, 480, 320), fill='#e8d8ae')
    draw.ellipse((145, 55, 335, 245), fill='#789064', outline='#4f6644', width=8)
    draw.ellipse((185, 90, 295, 200), fill='#f1c96e', outline='#c79a39', width=5)
    buffer = BytesIO()
    image.save(buffer, format='PNG')
    return ContentFile(buffer.getvalue(), name='synthetic-recipe.png')


def add_membership(user, space, role, active=False, household=None):
    membership = UserSpace.objects.create(
        user=user,
        space=space,
        active=active,
        household=household,
    )
    membership.groups.add(Group.objects.get(name=role))
    return membership


def make_recipe(space, author, name, with_image=False):
    recipe = Recipe.objects.create(
        name=name,
        description='Synthetic browser fixture for stable UI regression checks.',
        servings=4,
        servings_text='bowls',
        working_time=25,
        waiting_time=10,
        internal=True,
        created_by=author,
        space=space,
    )
    if with_image:
        recipe.image.save('synthetic-recipe.png', make_image(), save=True)

    keyword, _ = Keyword.objects.get_or_create(name='Browser baseline', space=space)
    recipe.keywords.add(keyword)
    gram, _ = Unit.objects.get_or_create(name='g', space=space)
    ml, _ = Unit.objects.get_or_create(name='ml', space=space)
    noodles, _ = Food.objects.get_or_create(name='Synthetic noodles', space=space)
    broth, _ = Food.objects.get_or_create(name='Synthetic vegetable broth', space=space)
    ginger, _ = Food.objects.get_or_create(name='Synthetic ginger', space=space)

    first = Step.objects.create(
        name='Prepare the ingredients',
        instruction='Measure the ingredients and prepare the work surface.',
        order=0,
        time=5,
        space=space,
    )
    first.ingredients.add(
        Ingredient.objects.create(food=None, unit=None, amount=0, is_header=True, note='Noodle base', order=0, space=space),
        Ingredient.objects.create(food=noodles, unit=gram, amount=Decimal('240'), order=1, space=space),
        Ingredient.objects.create(food=ginger, unit=gram, amount=Decimal('12'), order=2, space=space),
    )
    second = Step.objects.create(
        name='Simmer and serve',
        instruction='Bring the broth to a gentle simmer, add noodles, and cook until tender.',
        order=1,
        time=20,
        space=space,
    )
    second.ingredients.add(
        Ingredient.objects.create(food=None, unit=None, amount=0, is_header=True, note='Broth', order=0, space=space),
        Ingredient.objects.create(food=broth, unit=ml, amount=Decimal('700'), order=1, space=space),
    )
    recipe.steps.add(first, second)
    return recipe


with scopes_disabled():
    admin = USER_MODEL.objects.create_user(
        username='goal01-admin',
        email='goal01-admin@example.test',
        password=PASSWORD,
        first_name='Baseline',
        last_name='Admin',
    )
    member = USER_MODEL.objects.create_user(
        username='goal01-member',
        email='goal01-member@example.test',
        password=PASSWORD,
        first_name='Baseline',
        last_name='Member',
    )
    guest = USER_MODEL.objects.create_user(
        username='goal01-guest',
        email='goal01-guest@example.test',
        password=PASSWORD,
        first_name='Baseline',
        last_name='Guest',
    )

    primary = Space.objects.create(
        name='Baseline Test Kitchen',
        created_by=admin,
        space_setup_completed=True,
        household_setup_completed=True,
        allow_sharing=True,
    )
    secondary = Space.objects.create(
        name='Baseline Second Kitchen',
        created_by=admin,
        space_setup_completed=True,
        household_setup_completed=True,
        allow_sharing=True,
    )
    household = Household.objects.create(name='Synthetic Household', space=primary)
    add_membership(admin, primary, 'admin', active=True, household=household)
    add_membership(admin, secondary, 'admin', active=False)
    add_membership(member, primary, 'user', active=True, household=household)
    add_membership(guest, primary, 'guest', active=True, household=household)
    add_membership(member, secondary, 'user', active=False)

    image_recipe = make_recipe(primary, admin, 'Garden Noodle Bowl', with_image=True)
    no_image_recipe = make_recipe(
        primary,
        admin,
        'A Long Synthetic Recipe Name for Layout Regression and Narrow Screens',
        with_image=False,
    )
    make_recipe(secondary, admin, 'Second Space Sample Recipe', with_image=False)

    book = RecipeBook.objects.create(
        name='Baseline Favorites',
        description='Synthetic cookbook fixture.',
        created_by=admin,
        space=primary,
    )
    RecipeBookEntry.objects.create(book=book, recipe=image_recipe)
    RecipeBookEntry.objects.create(book=book, recipe=no_image_recipe)

    meal_type = MealType.objects.create(
        name='Dinner',
        order=0,
        color='#718b64',
        default=True,
        created_by=admin,
        space=primary,
    )
    now = datetime.now(timezone.utc).replace(hour=18, minute=0, second=0, microsecond=0)
    start = now + timedelta(days=1)
    MealPlan.objects.create(
        recipe=image_recipe,
        servings=Decimal('4'),
        title='Synthetic Tuesday Dinner',
        created_by=admin,
        meal_type=meal_type,
        from_date=start,
        to_date=start + timedelta(hours=1),
        space=primary,
    )

    shopping = ShoppingList.objects.create(name='Baseline Grocery List', space=primary)
    shopping_recipe = image_recipe
    list_entry = ShoppingListEntry.objects.create(
        food=Food.objects.get(name='Synthetic noodles', space=primary),
        unit=Unit.objects.get(name='g', space=primary),
        amount=Decimal('240'),
        order=0,
        created_by=admin,
        space=primary,
    )
    list_entry.shopping_lists.add(shopping)

    location = InventoryLocation.objects.create(
        name='Synthetic Pantry',
        household=household,
        created_by=admin,
        space=primary,
    )
    InventoryEntry.objects.create(
        inventory_location=location,
        amount=Decimal('500'),
        unit=Unit.objects.get(name='g', space=primary),
        food=Food.objects.get(name='Synthetic noodles', space=primary),
        created_by=admin,
        space=primary,
    )

print('Created synthetic test users, two spaces, recipes, cookbook, meal plan, shopping list, and pantry fixture.')
