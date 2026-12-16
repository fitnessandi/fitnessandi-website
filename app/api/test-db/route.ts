import { createServerClient } from '@/lib/supabase/server';

export const runtime = 'edge';

export async function GET(): Promise<Response> {
  try {
    console.log('[test-db] Testing Supabase connection...');
    
    const supabase = createServerClient();
    
    // Test 1: Count meals
    const { data: meals, error: mealsError } = await supabase
      .from('meals')
      .select('id, name, meal_slot, cuisine_type')
      .limit(5);
    
    if (mealsError) {
      return Response.json({
        success: false,
        error: 'Failed to fetch meals',
        details: mealsError
      }, { status: 500 });
    }
    
    // Test 2: Count total meals
    const { count, error: countError } = await supabase
      .from('meals')
      .select('*', { count: 'exact', head: true });
    
    if (countError) {
      return Response.json({
        success: false,
        error: 'Failed to count meals',
        details: countError
      }, { status: 500 });
    }
    
    // Test 3: Get North Indian meals
    const { data: indianMeals, error: indianError } = await supabase
      .from('meals')
      .select('id, name, cuisine_type')
      .eq('cuisine_type', 'North Indian')
      .limit(3);
    
    if (indianError) {
      return Response.json({
        success: false,
        error: 'Failed to fetch North Indian meals',
        details: indianError
      }, { status: 500 });
    }
    
    return Response.json({
      success: true,
      tests: {
        meals_sample: meals,
        total_meals: count,
        north_indian_meals: indianMeals,
        north_indian_count: indianMeals?.length || 0
      },
      message: 'Database is working!'
    }, { status: 200 });
    
  } catch (error) {
    return Response.json({
      success: false,
      error: 'Unexpected error',
      details: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
}
