<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Menu extends Model
{
    protected $table = 'menu';
    protected $fillable = [
        'name',
        'price',
        'image',
        'active'
    ];

    public static function getMenu()
    {
        return Menu::where('active', true)->get();
    }

    public function orders()
    {
        return $this->hasMany(Order::class, 'id_menu');
    }
}
